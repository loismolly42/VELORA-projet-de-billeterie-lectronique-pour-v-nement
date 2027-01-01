<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Identity\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Notifications produites par les actions réelles, et leur gestion par l'API. */
class NotificationApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $orga;

    private int $evenement;

    private int $pack;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->utilisateur('ADMIN');
        $this->orga = $this->utilisateur('ORGANISATEUR');
        $organisation = DB::table('organisations')->insertGetId([
            'nom' => 'Organisation', 'utilisateur_responsable_id' => $this->orga->id,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->evenement = DB::table('evenements')->insertGetId([
            'nom' => 'Soirée Élégance', 'type_evenement' => 'MARIAGE', 'date_debut' => now()->addMonth(),
            'lieu' => 'Douala', 'statut' => 'ACTIF', 'organisation_id' => $organisation,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->pack = DB::table('packs')->insertGetId([
            'nom' => 'Prestige', 'quota_invitations' => 100, 'nb_agents_autorises' => 2,
            'prix' => 50000, 'devise' => 'XAF', 'statut' => 'ACTIF', 'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('notifications')->delete();
    }

    public function test_un_nouveau_compte_prévient_les_seuls_administrateurs_actifs(): void
    {
        $suspendu = $this->utilisateur('ADMIN', 'SUSPENDU');
        DB::table('notifications')->delete();

        $this->postJson('/api/v1/register', [
            'nom' => 'Mbarga', 'prenom' => 'Claire', 'email' => 'claire@example.com',
            'password' => 'secret123!', 'password_confirmation' => 'secret123!',
        ])->assertCreated();

        $this->assertSame([$this->admin->id], DB::table('notifications')->pluck('notifiable_id')->map(intval(...))->all());
        $this->assertNotContains($suspendu->id, DB::table('notifications')->pluck('notifiable_id')->all());
        Sanctum::actingAs($this->admin);
        $this->getJson('/api/v1/notifications')->assertOk()
            ->assertJsonPath('data.0.code', 'COMPTE_CREE')
            ->assertJsonPath('data.0.categorie', 'UTILISATEURS')
            ->assertJsonPath('data.0.entite', 'Claire Mbarga')
            ->assertJsonPath('data.0.lue', false)
            ->assertJsonPath('compteurs.non_lues', 1);
    }

    public function test_commande_puis_paiement_produisent_deux_notifications(): void
    {
        Sanctum::actingAs($this->orga);
        $commande = $this->postJson('/api/v1/commandes', ['evenement_id' => $this->evenement, 'pack_id' => $this->pack])
            ->assertCreated()->json('data.id');

        Sanctum::actingAs($this->admin);
        $this->postJson("/api/v1/commandes/{$commande}/valider-paiement", ['methode' => 'ESPECES'])->assertSuccessful();
        // Une seconde confirmation est refusée et ne notifie pas.
        $this->postJson("/api/v1/commandes/{$commande}/valider-paiement", ['methode' => 'ESPECES'])->assertStatus(409);

        $this->assertEqualsCanonicalizing(['COMMANDE_EN_ATTENTE', 'PAIEMENT_CONFIRME'], $this->codes());
    }

    public function test_une_demande_d_agents_est_notifiée(): void
    {
        Sanctum::actingAs($this->orga);
        $this->postJson('/api/v1/demandes-agents', [
            'evenement_id' => $this->evenement, 'nombre_agents' => 3,
            'date_debut' => now()->addMonth()->toDateTimeString(), 'date_fin' => now()->addMonth()->addDay()->toDateTimeString(),
            'lieu_mission' => 'Douala',
        ])->assertCreated();

        $this->assertSame(['DEMANDE_AGENTS'], $this->codes());
    }

    public function test_l_annulation_est_notifiée_une_seule_fois(): void
    {
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULEE'])->assertOk();
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULE'])->assertOk();
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['nom' => 'Autre nom'])->assertOk();

        $this->assertSame(['EVENEMENT_ANNULE'], $this->codes());
    }

    public function test_un_billet_présenté_à_nouveau_alerte_sans_répétition(): void
    {
        $invitation = DB::table('invitations')->insertGetId([
            'evenement_id' => $this->evenement, 'reference' => (string) Str::ulid(),
            'type_invitation' => 'STANDARD', 'created_at' => now(), 'updated_at' => now(),
        ]);
        $billet = DB::table('billets')->insertGetId([
            'invitation_id' => $invitation, 'code_unique' => (string) Str::uuid(), 'type_billet' => 'STANDARD',
            'statut' => 'VALIDE', 'date_generation' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);
        Sanctum::actingAs($this->admin);

        $this->postJson("/api/v1/billets/{$billet}/scan")->assertOk()->assertJsonPath('resultat', 'ACCEPTE');
        $this->assertSame([], $this->codes());
        $this->postJson("/api/v1/billets/{$billet}/scan")->assertOk()->assertJsonPath('resultat', 'DEJA_UTILISE');
        $this->postJson("/api/v1/billets/{$billet}/scan")->assertOk();

        $this->assertSame(['BILLET_DEJA_UTILISE'], $this->codes());
        $this->travel(11)->minutes();
        $this->postJson("/api/v1/billets/{$billet}/scan")->assertOk();
        $this->assertCount(2, $this->codes());
    }

    public function test_une_action_annulée_ne_notifie_pas(): void
    {
        DB::beginTransaction();
        Evenement::query()->findOrFail($this->evenement)->update(['statut' => 'ANNULEE']);
        DB::rollBack();

        $this->assertSame([], $this->codes());
    }

    public function test_un_échec_de_notification_n_empêche_pas_l_action(): void
    {
        Schema::drop('notifications');
        Sanctum::actingAs($this->admin);

        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULEE'])->assertOk();
        $this->assertDatabaseHas('evenements', ['id' => $this->evenement, 'statut' => 'ANNULEE']);
    }

    public function test_filtres_lecture_et_suppression(): void
    {
        Sanctum::actingAs($this->orga);
        $this->postJson('/api/v1/commandes', ['evenement_id' => $this->evenement, 'pack_id' => $this->pack])->assertCreated();
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULEE'])->assertOk();

        $this->getJson('/api/v1/notifications?categorie=COMMERCIAL')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/notifications?priorite=CRITIQUE')->assertJsonCount(0, 'data');
        // Recherche insensible à la casse, sur un texte accentué.
        $this->getJson('/api/v1/notifications?q='.urlencode(DB::getDriverName() === 'sqlite' ? 'SOIRée' : 'ÉLÉGANCE'))->assertJsonCount(2, 'data');
        $this->getJson('/api/v1/notifications?q=100%25')->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/notifications?depuis='.urlencode(now()->addDay()->toIso8601String()))->assertJsonCount(0, 'data');
        $this->getJson('/api/v1/notifications?categorie=INCONNUE')->assertStatus(422);
        $this->getJson('/api/v1/notifications?per_page=1')
            ->assertJsonCount(1, 'data')->assertJsonPath('meta.total', 2)
            ->assertJsonPath('compteurs', ['total' => 2, 'non_lues' => 2, 'importantes' => 2, 'aujourdhui' => 2]);

        $id = $this->getJson('/api/v1/notifications')->json('data.0.id');
        $this->patchJson("/api/v1/notifications/{$id}", ['lue' => true])->assertOk()->assertJsonPath('data.lue', true);
        $this->getJson('/api/v1/notifications?lue=0')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/notifications?lue=1')->assertJsonCount(1, 'data');
        $this->patchJson("/api/v1/notifications/{$id}", ['lue' => false])->assertOk()->assertJsonPath('data.lue', false);
        $this->postJson('/api/v1/notifications/marquer-lues', ['ids' => [$id]])->assertOk()->assertJsonPath('data.marquees', 1);
        $this->postJson('/api/v1/notifications/marquer-lues')->assertOk()->assertJsonPath('data.marquees', 1);
        $this->deleteJson("/api/v1/notifications/{$id}")->assertNoContent();
        $this->getJson('/api/v1/notifications')->assertJsonPath('compteurs.total', 1)->assertJsonPath('compteurs.non_lues', 0);
    }

    public function test_chacun_n_accède_qu_à_ses_notifications(): void
    {
        $this->getJson('/api/v1/notifications')->assertUnauthorized();
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULEE'])->assertOk();
        $id = DB::table('notifications')->value('id');

        Sanctum::actingAs($this->orga);
        $this->getJson('/api/v1/notifications')->assertOk()->assertJsonCount(0, 'data');
        $this->patchJson("/api/v1/notifications/{$id}", ['lue' => true])->assertNotFound();
        $this->deleteJson("/api/v1/notifications/{$id}")->assertNotFound();
        $this->postJson('/api/v1/notifications/marquer-lues', ['ids' => [$id]])->assertOk()->assertJsonPath('data.marquees', 0);
        $this->assertDatabaseHas('notifications', ['id' => $id, 'read_at' => null]);
    }

    public function test_les_administrateurs_ne_peuvent_pas_se_verrouiller_dehors(): void
    {
        $roleOrga = Role::query()->where('code', 'ORGANISATEUR')->value('id');
        $roleAdmin = Role::query()->where('code', 'ADMIN')->value('id');
        Sanctum::actingAs($this->admin);

        // Seul administrateur : ni suspension, ni retrait de son rôle.
        $this->patchJson("/api/v1/users/{$this->admin->id}", ['statut' => 'SUSPENDU'])->assertStatus(409);
        $this->patchJson("/api/v1/users/{$this->admin->id}", ['role_ids' => [$roleOrga]])->assertStatus(409);
        $this->assertTrue($this->admin->fresh()->hasRole('ADMIN'));
        $this->patchJson("/api/v1/users/{$this->admin->id}", ['nom' => 'Nouveau', 'role_ids' => [$roleAdmin, $roleOrga]])->assertOk();

        // Avec un second administrateur : on suspend l'autre, jamais soi-même.
        $second = $this->utilisateur('ADMIN');
        $this->patchJson("/api/v1/users/{$this->admin->id}", ['statut' => 'SUSPENDU'])->assertStatus(409);
        $this->patchJson("/api/v1/users/{$second->id}", ['statut' => 'SUSPENDU'])->assertOk();
        $this->patchJson("/api/v1/users/{$this->orga->id}", ['statut' => 'SUSPENDU'])->assertOk();
    }

    public function test_la_lecture_d_un_rôle_et_d_une_permission_fonctionne(): void
    {
        Sanctum::actingAs($this->admin);
        $role = Role::query()->where('code', 'ADMIN')->value('id');
        $permission = $this->postJson('/api/v1/permissions', ['nom' => 'Lire', 'code' => 'LIRE', 'module' => 'TEST'])
            ->assertCreated()->json('data.id');

        $this->getJson("/api/v1/roles/{$role}")->assertOk()->assertJsonPath('data.code', 'ADMIN');
        $this->getJson("/api/v1/permissions/{$permission}")->assertOk()->assertJsonPath('data.code', 'LIRE');
    }

    /** @return list<string> */
    private function codes(): array
    {
        return DB::table('notifications')->where('notifiable_id', $this->admin->id)->pluck('data')
            ->map(fn (string $data) => json_decode($data, true)['code'])->all();
    }

    private function utilisateur(string $role, string $statut = 'ACTIF'): User
    {
        $user = User::factory()->create(['statut' => $statut]);
        $user->roles()->attach(Role::query()->where('code', $role)->value('id'));

        return $user;
    }
}
