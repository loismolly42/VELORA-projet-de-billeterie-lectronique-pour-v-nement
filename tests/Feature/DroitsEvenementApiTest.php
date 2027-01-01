<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commercial\Services\Personnes;
use App\Modules\Identity\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Droits d'un événement, vérifiés par des appels directs à l'API, sur le
 * schéma produit par les vraies migrations.
 */
class DroitsEvenementApiTest extends TestCase
{
    use RefreshDatabase;

    private User $orga;

    private User $admin;

    private int $evenement;

    protected function setUp(): void
    {
        parent::setUp();

        $this->orga = $this->utilisateur('ORGANISATEUR');
        $this->admin = $this->utilisateur('ADMIN');
        $this->evenement = $this->creerEvenement($this->orga);
        Sanctum::actingAs($this->orga);
    }

    public function test_les_personnes_sont_comptees_par_le_serveur(): void
    {
        $this->assertSame(1, Personnes::compter('STANDARD', null));
        $this->assertSame(2, Personnes::compter('COUPLE', null));
        $this->assertSame(2, Personnes::compter('COUPLE', ['places' => 1]));
        $this->assertSame(6, Personnes::compter('FAMILLE', ['places' => 6]));
        $this->assertSame(4, Personnes::compter('FAMILLE', []));
        $this->assertSame(2, Personnes::compter('STANDARD', null, 'couple'));
        $this->assertSame(5, Personnes::compter('STANDARD', ['places' => 5], 'STANDARD'));
    }

    public function test_sans_commande_payee_on_prepare_mais_on_ne_genere_ni_ne_distribue(): void
    {
        $this->commander(statut: 'EN_ATTENTE');

        $invitation = $this->inviter('STANDARD');
        $this->postJson('/api/v1/invites', ['evenement_id' => $this->evenement, 'nom' => 'Ekambi'])->assertCreated();

        $this->billet($invitation)->assertUnprocessable()->assertJsonValidationErrors('commande');
        $this->patchJson("/api/v1/invitations/$invitation", ['date_envoi' => now(), 'canal_envoi' => 'WHATSAPP'])
            ->assertUnprocessable()->assertJsonValidationErrors('commande');
        $this->postJson('/api/v1/affectations-agents', ['evenement_id' => $this->evenement, 'utilisateur_id' => $this->utilisateur('AGENT')->id])
            ->assertUnprocessable()->assertJsonValidationErrors('commande');

        $this->assertDatabaseCount('billets', 0);
        $this->assertDatabaseCount('affectations_agents', 0);
        $this->assertNull(DB::table('invitations')->value('date_envoi'));
    }

    public function test_le_quota_compte_les_personnes(): void
    {
        $this->commander(personnes: 7);

        $this->billet($this->inviter('STANDARD'))->assertCreated();
        $this->billet($this->inviter('COUPLE'))->assertCreated();
        $famille = $this->inviter('FAMILLE', ['places' => 3]);
        $this->billet($famille)->assertCreated();
        $couple = $this->inviter('COUPLE');
        $this->billet($couple)->assertUnprocessable()->assertJsonValidationErrors('quota');
        // Déclarer une place sur un couple ne contourne pas le décompte.
        $this->billet($this->inviter('COUPLE', ['places' => 1]))->assertUnprocessable();
        $this->billet($this->inviter('STANDARD'))->assertCreated();
        $this->billet($this->inviter('STANDARD'))->assertUnprocessable();

        $this->assertDatabaseCount('billets', 4);
        $this->getJson("/api/v1/evenements/{$this->evenement}/droits")->assertOk()
            ->assertJsonPath('data.quota_personnes', 7)
            ->assertJsonPath('data.personnes_utilisees', 7)
            ->assertJsonPath('data.personnes_restantes', 0);
    }

    public function test_agrandir_une_invitation_apres_coup_est_refuse_et_annule(): void
    {
        $this->commander(personnes: 3);
        $invitation = $this->inviter('STANDARD');
        $this->billet($invitation)->assertCreated();

        $this->patchJson("/api/v1/invitations/$invitation", ['personnalisation' => ['places' => 4, 'titre' => 'A']])
            ->assertUnprocessable()->assertJsonValidationErrors('quota');
        $this->assertNull(DB::table('invitations')->value('personnalisation'));

        // Dans la limite, toutes les autres clés sont conservées.
        $this->patchJson("/api/v1/invitations/$invitation", ['personnalisation' => ['places' => 3, 'titre' => 'A']])
            ->assertOk()->assertJsonPath('data.personnalisation.titre', 'A');
        $this->patchJson("/api/v1/invitations/$invitation", ['type_invitation' => 'COUPLE'])->assertOk();

        foreach ([0, -2, 101, 'beaucoup', 1.5] as $places) {
            $this->patchJson("/api/v1/invitations/$invitation", ['personnalisation' => ['places' => $places]])
                ->assertUnprocessable()->assertJsonValidationErrors('personnalisation');
        }
    }

    public function test_les_commandes_payees_se_cumulent_et_un_billet_annule_libere_sa_place(): void
    {
        $this->commander(personnes: 1);
        $premiere = $this->inviter('STANDARD');
        $billet = $this->billet($premiere)->assertCreated()->json('data.id');
        $seconde = $this->inviter('STANDARD');

        $this->billet($seconde)->assertUnprocessable()->assertJsonValidationErrors('quota');

        Sanctum::actingAs($this->admin);
        // Un billet annulé libère sa place ; le réactiver exige qu'elle soit libre.
        $this->patchJson("/api/v1/billets/$billet", ['statut' => 'ANNULE'])->assertOk();
        $this->billet($seconde)->assertCreated();
        Sanctum::actingAs($this->orga);
        $this->assertDatabaseHas('billets', ['id' => $billet, 'statut' => 'ANNULE']);
        $this->assertDatabaseCount('historique_actions', 0);

        $this->commander(personnes: 1);
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/billets/$billet", ['statut' => 'VALIDE'])->assertOk();
    }

    public function test_les_droits_ne_passent_pas_d_un_evenement_a_un_autre(): void
    {
        $this->commander(personnes: 50);
        $autre = $this->creerEvenement($this->orga);
        $invitation = $this->inviter('STANDARD', evenement: $autre);

        $this->billet($invitation)->assertUnprocessable()->assertJsonValidationErrors('commande');

        Sanctum::actingAs($this->utilisateur('ORGANISATEUR'));
        $this->getJson("/api/v1/evenements/{$this->evenement}/droits")->assertForbidden();
    }

    public function test_les_agents_sont_limites_par_le_pack(): void
    {
        $this->commander(agents: 1);
        $premier = $this->utilisateur('AGENT');
        $second = $this->utilisateur('AGENT');

        $demande = $this->affecter($premier)->assertCreated()->json('data.id');
        $this->affecter($second)->assertUnprocessable()->assertJsonValidationErrors('agents');

        Sanctum::actingAs($this->admin);
        $this->postJson("/api/v1/affectations-agents/$demande/valider")->assertOk();

        // Révoquer libère la place.
        $this->postJson("/api/v1/affectations-agents/$demande/revoquer")->assertOk();
        $this->affecter($second)->assertCreated();
    }

    public function test_valider_une_demande_dont_la_commande_est_annulee_est_une_derogation_tracee(): void
    {
        $commande = $this->commander(agents: 1);
        $demande = $this->affecter($this->utilisateur('AGENT'))->assertCreated()->json('data.id');
        DB::table('commandes')->where('id', $commande)->update(['statut' => 'ANNULEE']);

        // Seul l'administrateur valide : passer outre reste une dérogation tracée.
        Sanctum::actingAs($this->admin);
        $this->postJson("/api/v1/affectations-agents/$demande/valider")->assertOk();
        $this->assertJournal('DEPASSEMENT_AGENTS', 1);
    }

    public function test_un_modele_reserve_exige_le_bon_pack(): void
    {
        $petit = $this->pack('Intime');
        $grand = $this->pack('Prestige');
        $libre = $this->modele('Libre');

        Sanctum::actingAs($this->admin);
        $reserve = $this->postJson('/api/v1/modeles-invitations', ['nom' => 'Royal', 'statut' => 'ACTIF', 'pack_ids' => [$grand]])
            ->assertCreated()->assertJsonPath('data.pack_ids', [$grand])->json('data.id');

        Sanctum::actingAs($this->orga);
        $this->creerInvitation(['modele_id' => $libre])->assertCreated();
        $this->creerInvitation(['modele_id' => $reserve])->assertUnprocessable()->assertJsonValidationErrors('modele');

        $this->commander(pack: $petit);
        $invitation = $this->inviter('STANDARD');
        $this->patchJson("/api/v1/invitations/$invitation", ['modele_id' => $reserve])
            ->assertUnprocessable()->assertJsonValidationErrors('modele');
        $this->getJson("/api/v1/evenements/{$this->evenement}/droits")
            ->assertJsonPath('data.modeles_verrouilles', [$reserve])
            ->assertJsonPath('data.modeles_debloques', []);

        $this->commander(pack: $grand);
        $this->patchJson("/api/v1/invitations/$invitation", ['modele_id' => $reserve])->assertOk();
        $this->getJson("/api/v1/evenements/{$this->evenement}/droits")->assertJsonPath('data.modeles_debloques', [$reserve]);

        // L'organisateur ne peut pas ouvrir un modèle lui-même.
        $this->patchJson("/api/v1/modeles-invitations/$reserve", ['pack_ids' => []])->assertForbidden();

        Sanctum::actingAs($this->admin);
        $this->deleteJson("/api/v1/packs/$grand")->assertConflict();
    }

    public function test_seul_l_administrateur_valide_un_paiement_une_seule_fois(): void
    {
        $commande = $this->commander(statut: 'EN_ATTENTE', montant: 180000);
        $url = "/api/v1/commandes/$commande/valider-paiement";

        $this->postJson($url, ['methode' => 'ESPECES'])->assertForbidden();
        $this->patchJson("/api/v1/commandes/$commande", ['statut' => 'PAYEE'])->assertForbidden();
        $this->postJson('/api/v1/commandes', ['evenement_id' => $this->evenement, 'pack_id' => $this->pack('X'), 'statut' => 'PAYEE', 'quota_invitations' => 9999])
            ->assertCreated()->assertJsonPath('data.statut', 'EN_ATTENTE');
        $this->assertDatabaseMissing('commandes', ['statut' => 'PAYEE']);

        Sanctum::actingAs($this->admin);
        $this->postJson($url, ['methode' => 'CHEQUE'])->assertUnprocessable();
        $this->postJson($url, ['methode' => 'MTN_MOMO', 'reference_transaction' => 'MP-1', 'montant' => 1])
            ->assertCreated()
            ->assertJsonPath('data.montant', '180000.00')
            ->assertJsonPath('data.statut', 'PAYE');
        $this->postJson($url, ['methode' => 'ESPECES'])->assertConflict();

        $this->assertDatabaseHas('commandes', ['id' => $commande, 'statut' => 'PAYEE']);
        $this->assertDatabaseCount('paiements', 1);
    }

    public function test_l_administrateur_depasse_les_droits_et_chaque_intervention_est_journalisee(): void
    {
        $this->commander(personnes: 1, agents: 0);
        $invitation = $this->inviter('COUPLE');

        Sanctum::actingAs($this->admin);
        $this->billet($invitation)->assertCreated();
        $this->assertJournal('DEPASSEMENT_QUOTA', 1);
        $this->affecter($this->utilisateur('AGENT'))->assertCreated();
        $this->assertJournal('DEPASSEMENT_AGENTS', 1);

        $entree = DB::table('historique_actions')->where('action', 'DEPASSEMENT_QUOTA')->first();
        $this->assertSame($this->admin->id, (int) $entree->user_id);
        $this->assertSame($this->evenement, (int) $entree->entite_id);
        $this->assertSame(['quota_personnes' => 1, 'personnes_avant' => 0, 'personnes_apres' => 2], json_decode($entree->nouvelles_valeurs, true));
        $this->getJson('/api/v1/historique-actions?module=DROITS')->assertOk()->assertJsonCount(2, 'data');

        // L'organisateur reste limité et ne voit pas les interventions.
        Sanctum::actingAs($this->orga);
        $this->billet($this->inviter('STANDARD'))->assertUnprocessable()->assertJsonValidationErrors('quota');
        $this->getJson('/api/v1/historique-actions')->assertOk()->assertJsonCount(0, 'data');
        $this->assertJournal('DEPASSEMENT_QUOTA', 1);
    }

    public function test_l_administrateur_agit_sans_commande_et_hors_pack_avec_trace(): void
    {
        $reserve = $this->modele('Royal');
        DB::table('modele_pack')->insert(['modele_id' => $reserve, 'pack_id' => $this->pack('Prestige')]);

        Sanctum::actingAs($this->admin);
        $invitation = $this->creerInvitation(['modele_id' => $reserve])->assertCreated()->json('data.id');
        $this->assertJournal('MODELE_HORS_PACK', 1);
        $this->billet($invitation)->assertCreated();
        $this->assertJournal('ACTION_SANS_COMMANDE_PAYEE', 1);
        $this->assertJournal('DEPASSEMENT_QUOTA', 1);
    }

    public function test_une_intervention_dans_les_droits_n_est_pas_journalisee(): void
    {
        $this->commander(personnes: 10, agents: 2);
        $invitation = $this->inviter('STANDARD');

        Sanctum::actingAs($this->admin);
        $this->billet($invitation)->assertCreated();
        $this->affecter($this->utilisateur('AGENT'))->assertCreated();
        $this->assertDatabaseMissing('historique_actions', ['module' => 'DROITS']);
    }

    public function test_les_demandes_de_service_d_agents_restent_ouvertes_sans_commande(): void
    {
        $this->postJson('/api/v1/demandes-agents', [
            'evenement_id' => $this->evenement, 'nombre_agents' => 5, 'lieu_mission' => 'Douala',
            'date_debut' => '2027-06-24 17:00:00', 'date_fin' => '2027-06-24 23:00:00',
        ])->assertCreated();

        // La demande n'ouvre aucun droit d'affectation.
        $this->affecter($this->utilisateur('AGENT'))->assertUnprocessable()->assertJsonValidationErrors('commande');
    }

    public function test_personne_ne_marque_une_commande_payee_sans_passer_par_le_paiement(): void
    {
        $commande = $this->commander(statut: 'EN_ATTENTE');
        $url = "/api/v1/commandes/$commande";
        Sanctum::actingAs($this->admin);

        // Les variantes que MySQL tiendrait pour égales sont refusées aussi.
        foreach (['PAYEE', 'payee', 'Payée', 'PAYE'] as $statut) {
            $this->patchJson($url, ['statut' => $statut])->assertUnprocessable()->assertJsonValidationErrors('statut');
        }
        $this->postJson('/api/v1/commandes', [
            'reference' => 'ADM-1', 'utilisateur_id' => $this->orga->id, 'evenement_id' => $this->evenement,
            'type_commande' => 'EXTENSION', 'quota_invitations' => 50, 'montant' => 1, 'statut' => 'PAYEE',
            'date_commande' => now(),
        ])->assertUnprocessable()->assertJsonValidationErrors('statut');
        $this->assertDatabaseMissing('commandes', ['statut' => 'PAYEE']);

        $this->postJson("$url/valider-paiement", ['methode' => 'ESPECES'])->assertCreated();
        // Un formulaire qui renvoie le statut inchangé reste accepté.
        $this->patchJson($url, ['statut' => 'PAYEE', 'type_commande' => 'ACHAT_PACK'])->assertOk();
        $this->patchJson($url, ['statut' => 'EN_ATTENTE'])->assertUnprocessable();

        // Annuler puis rouvrir ne permet pas un second paiement.
        $this->patchJson($url, ['statut' => 'ANNULEE'])->assertOk();
        $this->patchJson($url, ['statut' => 'EN_ATTENTE'])->assertOk();
        $this->postJson("$url/valider-paiement", ['methode' => 'ESPECES'])->assertConflict();
        $this->assertDatabaseCount('paiements', 1);
    }

    private function assertJournal(string $action, int $nombre): void
    {
        $this->assertSame($nombre, DB::table('historique_actions')->where('action', $action)->count(), $action);
    }

    private function utilisateur(string $code): User
    {
        $user = User::factory()->create();
        $role = Role::query()->firstOrCreate(['code' => $code], ['nom' => $code]);
        $user->roles()->attach($role);

        return $user;
    }

    private function creerEvenement(User $proprietaire): int
    {
        $organisation = DB::table('organisations')->insertGetId([
            'nom' => 'Org '.Str::random(6), 'utilisateur_responsable_id' => $proprietaire->id,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        return DB::table('evenements')->insertGetId([
            'nom' => 'Mariage', 'type_evenement' => 'MARIAGE', 'date_debut' => '2027-06-24 18:00:00', 'lieu' => 'Douala',
            'organisation_id' => $organisation, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function pack(string $nom): int
    {
        return DB::table('packs')->insertGetId([
            'nom' => $nom, 'quota_invitations' => 100, 'nb_agents_autorises' => 2, 'prix' => 1000,
            'statut' => 'ACTIF', 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function modele(string $nom): int
    {
        return DB::table('modeles_invitations')->insertGetId([
            'nom' => $nom, 'statut' => 'ACTIF', 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    private function commander(int $personnes = 100, int $agents = 0, string $statut = 'PAYEE', ?int $pack = null, int $montant = 1000): int
    {
        return DB::table('commandes')->insertGetId([
            'reference' => (string) Str::ulid(), 'utilisateur_id' => $this->orga->id, 'evenement_id' => $this->evenement,
            'pack_id' => $pack, 'type_commande' => 'ACHAT_PACK', 'quota_invitations' => $personnes,
            'nb_agents_autorises' => $agents, 'montant' => $montant, 'statut' => $statut,
            'date_commande' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    /** @param  array<string, mixed>  $extra */
    private function creerInvitation(array $extra = []): TestResponse
    {
        return $this->postJson('/api/v1/invitations', ['evenement_id' => $this->evenement, 'type_invitation' => 'STANDARD', ...$extra]);
    }

    /** @param  array<string, mixed>|null  $personnalisation */
    private function inviter(string $type, ?array $personnalisation = null, ?int $evenement = null): int
    {
        return $this->creerInvitation([
            'evenement_id' => $evenement ?? $this->evenement,
            'type_invitation' => $type,
            'personnalisation' => $personnalisation,
        ])->assertCreated()->json('data.id');
    }

    private function billet(int $invitation): TestResponse
    {
        $type = DB::table('invitations')->where('id', $invitation)->value('type_invitation');

        return $this->postJson('/api/v1/billets', ['invitation_id' => $invitation, 'type_billet' => $type]);
    }

    private function affecter(User $agent): TestResponse
    {
        return $this->postJson('/api/v1/affectations-agents', ['evenement_id' => $this->evenement, 'utilisateur_id' => $agent->id]);
    }
}
