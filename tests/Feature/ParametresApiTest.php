<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Paramètres publics, sécurité du compte, préférences d'alertes et journal d'activité. */
class ParametresApiTest extends TestCase
{
    use RefreshDatabase;

    private const MOT_DE_PASSE = 'motdepasse123';

    private User $admin;

    private User $orga;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->utilisateur('ADMIN');
        $this->orga = $this->utilisateur('ORGANISATEUR');
    }

    public function test_les_coordonnées_et_conditions_sont_publiques_et_vides_au_départ(): void
    {
        $this->getJson('/api/v1/public/parametres')->assertOk()
            ->assertJsonPath('data.contact_email', null)
            ->assertJsonPath('data.conditions_vente', null);
    }

    public function test_l_administrateur_enregistre_et_la_lecture_publique_suit(): void
    {
        Sanctum::actingAs($this->admin);
        $this->putJson('/api/v1/parametres', [
            'contact_email' => 'contact@velora.cm', 'contact_telephone' => '+237 6 99 00 00 00',
            'adresse' => 'Akwa, Douala', 'conditions_vente' => "Paiement avant activation.\nAucun remboursement après envoi.",
        ])->assertOk()->assertJsonPath('data.adresse', 'Akwa, Douala');

        $date = $this->getJson('/api/v1/public/parametres')->assertOk()
            ->assertJsonPath('data.contact_email', 'contact@velora.cm')
            ->assertJsonPath('data.conditions_vente', "Paiement avant activation.\nAucun remboursement après envoi.")
            ->json('data.conditions_mises_a_jour_le');
        $this->assertNotNull($date);

        // Un champ absent reste, un champ vide s'efface, et la date des conditions ne bouge pas.
        $this->travel(1)->hours();
        $this->putJson('/api/v1/parametres', ['adresse' => ''])->assertOk()
            ->assertJsonPath('data.adresse', null)
            ->assertJsonPath('data.contact_email', 'contact@velora.cm')
            ->assertJsonPath('data.conditions_mises_a_jour_le', $date);
        $this->assertDatabaseCount('parametres', 1);

        $entree = $this->entree('PARAMETRES', 'MODIFICATION');
        $this->assertSame($this->admin->id, (int) $entree->user_id);
    }

    public function test_seul_un_administrateur_modifie_les_paramètres(): void
    {
        $this->putJson('/api/v1/parametres', ['adresse' => 'X'])->assertUnauthorized();
        Sanctum::actingAs($this->orga);
        $this->putJson('/api/v1/parametres', ['adresse' => 'X'])->assertForbidden();
        $this->getJson('/api/v1/parametres/regles')->assertForbidden();
        $this->getJson('/api/v1/notifications/preferences')->assertForbidden();
        $this->assertDatabaseCount('parametres', 0);
    }

    public function test_les_saisies_invalides_sont_refusées(): void
    {
        Sanctum::actingAs($this->admin);
        $this->putJson('/api/v1/parametres', ['contact_email' => 'pas-une-adresse', 'contact_telephone' => 'abc'])
            ->assertUnprocessable()->assertJsonValidationErrors(['contact_email', 'contact_telephone']);
    }

    public function test_les_règles_annoncées_sont_celles_appliquées(): void
    {
        Sanctum::actingAs($this->admin);
        $regles = $this->getJson('/api/v1/parametres/regles')->assertOk()->json('data');
        $this->assertSame(['STANDARD' => 1, 'COUPLE' => 2, 'FAMILLE' => 4], $regles['places_par_type']);
        $this->assertSame(25, $regles['modele_archive_max_mo']);

        $essai = ['identifiant' => 'inconnu@example.com', 'password' => 'faux'];
        for ($i = 0; $i < $regles['connexions_par_minute']; $i++) {
            $this->postJson('/api/v1/login', $essai)->assertUnprocessable();
        }
        $this->postJson('/api/v1/login', $essai)->assertStatus(429);

        // Le compteur est commun aux connexions et aux inscriptions d'une même adresse.
        $this->travel(2)->minutes();
        $this->postJson('/api/v1/register', [
            'nom' => 'Court', 'email' => 'court@example.com',
            'password' => str_repeat('a', $regles['mot_de_passe_minimum'] - 1),
            'password_confirmation' => str_repeat('a', $regles['mot_de_passe_minimum'] - 1),
        ])->assertJsonValidationErrors('password');
    }

    public function test_le_changement_de_mot_de_passe_exige_l_actuel(): void
    {
        $jeton = $this->admin->createToken('a')->plainTextToken;
        $nouveau = ['password' => 'nouveau-secret-1', 'password_confirmation' => 'nouveau-secret-1'];

        $this->withToken($jeton)->putJson('/api/v1/mot-de-passe', ['mot_de_passe_actuel' => 'faux', ...$nouveau])
            ->assertJsonValidationErrors('mot_de_passe_actuel');
        $this->assertTrue(Hash::check(self::MOT_DE_PASSE, $this->admin->fresh()->password));

        $this->withToken($jeton)->putJson('/api/v1/mot-de-passe', ['mot_de_passe_actuel' => self::MOT_DE_PASSE, ...$nouveau])->assertOk();
        $this->assertTrue(Hash::check('nouveau-secret-1', $this->admin->fresh()->password));

        $entree = $this->entree('SECURITE', 'MOT_DE_PASSE');
        $this->assertStringNotContainsString('nouveau-secret-1', json_encode($entree));
        $this->assertStringNotContainsString($this->admin->fresh()->password, json_encode($entree));
    }

    public function test_déconnecter_les_autres_sessions_garde_la_session_courante(): void
    {
        $courant = $this->admin->createToken('courant')->plainTextToken;
        $this->admin->createToken('autre');
        $this->admin->createToken('encore');
        $etranger = $this->orga->createToken('orga');

        $this->withToken($courant)->getJson('/api/v1/sessions')->assertOk()->assertJsonPath('data.autres_sessions', 2);
        $this->withToken($courant)->postJson('/api/v1/sessions/deconnecter-autres')->assertOk();

        $this->assertSame(1, $this->admin->tokens()->count());
        $this->assertSame('courant', $this->admin->tokens()->value('name'));
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $etranger->accessToken->id]);
        $this->assertSame(2, json_decode($this->entree('SECURITE', 'SESSIONS_DECONNECTEES')->nouvelles_valeurs, true)['nombre']);
    }

    public function test_une_catégorie_coupée_ne_notifie_plus_sauf_en_cas_critique(): void
    {
        $autre = $this->utilisateur('ADMIN');
        Sanctum::actingAs($this->admin);
        $this->putJson('/api/v1/notifications/preferences', ['desactivees' => ['UTILISATEURS', 'INVITATIONS']])
            ->assertOk()
            ->assertJsonPath('data.categories.0.active', false)
            ->assertJsonPath('data.critiques_toujours_actives', true);
        DB::table('notifications')->delete();

        User::factory()->create();
        $this->assertSame([$autre->id], DB::table('notifications')->pluck('notifiable_id')->map(intval(...))->all());

        // Billet déjà utilisé : alerte critique, envoyée malgré la catégorie coupée.
        DB::table('notifications')->delete();
        $this->scannerDeuxFois();
        $this->assertSame(2, DB::table('notifications')->count());

        $this->putJson('/api/v1/notifications/preferences', ['desactivees' => ['CRITIQUE']])->assertUnprocessable();
        $this->putJson('/api/v1/notifications/preferences', ['desactivees' => []])
            ->assertOk()->assertJsonPath('data.categories.0.active', true);
    }

    public function test_le_journal_retient_les_actions_sensibles_de_l_administrateur(): void
    {
        Sanctum::actingAs($this->admin);
        $agent = Role::query()->firstOrCreate(['code' => 'AGENT'], ['nom' => 'Agent', 'statut' => 'ACTIF']);

        $id = $this->postJson('/api/v1/users', [
            'nom' => 'Mbarga', 'prenom' => 'Claire', 'email' => 'claire@example.com',
            'password' => 'secret123!', 'password_confirmation' => 'secret123!',
        ])->assertCreated()->json('data.id');
        $this->putJson("/api/v1/users/{$id}", ['role_ids' => [$agent->id]])->assertOk();
        $this->putJson("/api/v1/users/{$id}", ['statut' => 'SUSPENDU'])->assertOk();
        $this->deleteJson("/api/v1/users/{$id}")->assertNoContent();

        $pack = $this->postJson('/api/v1/packs', [
            'nom' => 'Prestige', 'quota_invitations' => 100, 'nb_agents_autorises' => 2, 'prix' => 50000, 'devise' => 'XAF', 'statut' => 'ACTIF',
        ])->assertCreated()->json('data.id');
        $this->putJson("/api/v1/packs/{$pack}", ['prix' => 60000])->assertOk();

        foreach (['CREATION', 'ROLES', 'SUSPENSION', 'SUPPRESSION'] as $action) {
            $this->assertSame($id, (int) $this->entree('UTILISATEURS', $action)->entite_id);
        }
        $modification = $this->entree('COMMERCIAL', 'MODIFICATION');
        $this->assertSame(['prix'], array_keys(json_decode($modification->anciennes_valeurs, true)));
        $this->assertStringNotContainsString('secret123', json_encode(DB::table('historique_actions')->get()));

        $this->getJson('/api/v1/historique-actions?module=UTILISATEURS')->assertOk()
            ->assertJsonPath('data.0.action', 'SUPPRESSION')
            ->assertJsonPath('data.0.administrateur', trim($this->admin->prenom.' '.$this->admin->nom));
    }

    public function test_commande_paiement_annulation_et_événement_sont_journalisés(): void
    {
        $organisation = DB::table('organisations')->insertGetId([
            'nom' => 'Org', 'utilisateur_responsable_id' => $this->orga->id, 'created_at' => now(), 'updated_at' => now(),
        ]);
        $evenement = DB::table('evenements')->insertGetId([
            'nom' => 'Gala', 'type_evenement' => 'MARIAGE', 'date_debut' => now()->addMonth(), 'lieu' => 'Douala',
            'statut' => 'ACTIF', 'organisation_id' => $organisation, 'created_at' => now(), 'updated_at' => now(),
        ]);
        $pack = DB::table('packs')->insertGetId([
            'nom' => 'Prestige', 'quota_invitations' => 100, 'nb_agents_autorises' => 2,
            'prix' => 50000, 'devise' => 'XAF', 'statut' => 'ACTIF', 'created_at' => now(), 'updated_at' => now(),
        ]);

        // La commande de l'organisateur n'est pas une action d'administration.
        Sanctum::actingAs($this->orga);
        $commande = $this->postJson('/api/v1/commandes', ['evenement_id' => $evenement, 'pack_id' => $pack])->assertCreated()->json('data.id');
        $this->assertDatabaseCount('historique_actions', 0);

        Sanctum::actingAs($this->admin);
        $this->postJson("/api/v1/commandes/{$commande}/valider-paiement", ['methode' => 'ESPECES'])->assertSuccessful();
        $this->assertDatabaseCount('historique_actions', 1);
        $this->entree('COMMERCIAL', 'PAIEMENT_VALIDE');

        $this->putJson("/api/v1/commandes/{$commande}", ['statut' => 'ANNULEE'])->assertOk();
        $this->entree('COMMERCIAL', 'ANNULATION');
        $this->putJson("/api/v1/evenements/{$evenement}", ['statut' => 'ANNULE'])->assertOk();
        $this->entree('EVENEMENTS', 'ANNULATION');
    }

    public function test_les_modèles_et_leurs_packs_sont_journalisés(): void
    {
        Sanctum::actingAs($this->admin);
        $pack = DB::table('packs')->insertGetId([
            'nom' => 'Royal', 'quota_invitations' => 10, 'nb_agents_autorises' => 0,
            'prix' => 1000, 'devise' => 'XAF', 'statut' => 'ACTIF', 'created_at' => now(), 'updated_at' => now(),
        ]);
        $modele = $this->postJson('/api/v1/modeles-invitations', [
            'nom' => 'Jardin', 'configuration' => ['composant' => 'classique', 'categorie' => 'MARIAGE'],
        ])->assertCreated()->json('data.id');
        $this->putJson("/api/v1/modeles-invitations/{$modele}", ['pack_ids' => [$pack], 'statut' => 'INACTIF'])->assertOk();

        $this->assertSame($modele, (int) $this->entree('MODELES', 'CREATION')->entite_id);
        $this->entree('MODELES', 'ACCES');
        $this->entree('MODELES', 'MODIFICATION');
    }

    private function entree(string $module, string $action): object
    {
        $entree = DB::table('historique_actions')->where(['module' => $module, 'action' => $action])->first();
        $this->assertNotNull($entree, "Entrée {$module}/{$action} absente du journal.");

        return $entree;
    }

    private function scannerDeuxFois(): void
    {
        $organisation = DB::table('organisations')->insertGetId([
            'nom' => 'Org', 'utilisateur_responsable_id' => $this->orga->id, 'created_at' => now(), 'updated_at' => now(),
        ]);
        $evenement = DB::table('evenements')->insertGetId([
            'nom' => 'Gala', 'type_evenement' => 'MARIAGE', 'date_debut' => now()->addDay(), 'lieu' => 'Douala',
            'statut' => 'ACTIF', 'organisation_id' => $organisation, 'created_at' => now(), 'updated_at' => now(),
        ]);
        $invitation = DB::table('invitations')->insertGetId([
            'evenement_id' => $evenement, 'reference' => (string) Str::ulid(),
            'type_invitation' => 'STANDARD', 'created_at' => now(), 'updated_at' => now(),
        ]);
        $billet = DB::table('billets')->insertGetId([
            'invitation_id' => $invitation, 'code_unique' => (string) Str::uuid(), 'type_billet' => 'STANDARD',
            'statut' => 'VALIDE', 'date_generation' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);

        $this->postJson("/api/v1/billets/{$billet}/scan")->assertSuccessful();
        $this->postJson("/api/v1/billets/{$billet}/scan");
    }

    private function utilisateur(string $role): User
    {
        $user = User::factory()->create(['statut' => 'ACTIF', 'password' => self::MOT_DE_PASSE]);
        $user->roles()->attach(Role::query()->firstOrCreate(
            ['code' => $role], ['nom' => ucfirst(strtolower($role)), 'statut' => 'ACTIF'],
        ));

        return $user;
    }
}
