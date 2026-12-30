<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccordeDesDroits;
use Tests\TestCase;

class AgentServicesApiTest extends TestCase
{
    use AccordeDesDroits;

    protected function setUp(): void
    {
        parent::setUp();

        $this->createAgentServicesSchema();
        $this->preparerTablesDroits();
    }

    public function test_admin_manages_agent_profiles_and_agent_can_update_only_own_information(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $agentUser = $this->userWithRole('AGENT');
        $organizer = $this->userWithRole('ORGANISATEUR');

        Sanctum::actingAs($admin);

        $agent = $this->postJson('/api/v1/agents', [
            'utilisateur_id' => $agentUser->id,
            'type_agent' => 'SECURITE',
            'informations_complementaires' => ['zone' => 'ENTREE'],
        ])->assertCreated()
            ->assertJsonPath('data.statut', 'ACTIF')
            ->json('data');

        $this->postJson('/api/v1/agents', [
            'utilisateur_id' => $organizer->id,
            'type_agent' => 'SECURITE',
        ])->assertUnprocessable();

        Sanctum::actingAs($agentUser);

        $this->getJson('/api/v1/agents')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->patchJson('/api/v1/agents/'.$agent['id'], [
            'informations_complementaires' => ['zone' => 'PARKING'],
        ])->assertOk()
            ->assertJsonPath('data.informations_complementaires.zone', 'PARKING');

        $this->patchJson('/api/v1/agents/'.$agent['id'], [
            'statut' => 'INACTIF',
        ])->assertUnprocessable();

        $this->deleteJson('/api/v1/agents/'.$agent['id'])->assertForbidden();

        Sanctum::actingAs($admin);

        $this->patchJson('/api/v1/agents/'.$agent['id'], [
            'statut' => 'INACTIF',
        ])->assertOk()
            ->assertJsonPath('data.statut', 'INACTIF');
    }

    public function test_organizer_requests_agents_for_owned_events_and_admin_approves_them(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');

        $eventId = $this->createEvent($organizer);
        $otherEventId = $this->createEvent($otherOrganizer);

        Sanctum::actingAs($organizer);

        $demand = $this->postJson('/api/v1/demandes-agents', [
            'evenement_id' => $eventId,
            'nombre_agents' => 3,
            'date_debut' => '2027-01-10 16:00:00',
            'date_fin' => '2027-01-10 23:00:00',
            'lieu_mission' => 'Entrée principale',
        ])->assertCreated()
            ->assertJsonPath('data.utilisateur_id', $organizer->id)
            ->assertJsonPath('data.statut', 'EN_ATTENTE')
            ->assertJsonPath('data.montant', null)
            ->assertJsonPath('data.devise', 'XAF')
            ->json('data');

        $this->postJson('/api/v1/demandes-agents', [
            'evenement_id' => $otherEventId,
            'nombre_agents' => 3,
            'date_debut' => '2027-01-10 16:00:00',
            'date_fin' => '2027-01-10 23:00:00',
            'lieu_mission' => 'Entrée principale',
        ])->assertUnprocessable();

        $this->patchJson('/api/v1/demandes-agents/'.$demand['id'], [
            'statut' => 'APPROUVEE',
        ])->assertUnprocessable();

        Sanctum::actingAs($admin);

        $this->patchJson('/api/v1/demandes-agents/'.$demand['id'], [
            'statut' => 'APPROUVEE',
            'montant' => 50000,
        ])->assertOk()
            ->assertJsonPath('data.statut', 'APPROUVEE')
            ->assertJsonPath('data.montant', '50000.00');

        $this->getJson('/api/v1/demandes-agents')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        DB::table('paiements')->insert([
            'demande_agent_id' => $demand['id'],
        ]);

        $this->deleteJson('/api/v1/demandes-agents/'.$demand['id'])
            ->assertConflict();
    }

    public function test_organizer_requests_user_assignments_and_admin_manages_them(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');

        $eventId = $this->createEvent($organizer);
        $assignedUser = User::factory()->create();

        // L'organisateur demande l'affectation d'un utilisateur.
        Sanctum::actingAs($organizer);

        $assignment = $this->postJson('/api/v1/affectations-agents', [
            'utilisateur_id' => $assignedUser->id,
            'evenement_id' => $eventId,
        ])->assertCreated()
            ->assertJsonPath('data.utilisateur_id', $assignedUser->id)
            ->assertJsonPath('data.demandeur_id', $organizer->id)
            ->assertJsonPath('data.statut', 'EN_ATTENTE')
            ->json('data');

        // L'administrateur valide la demande.
        Sanctum::actingAs($admin);

        $this->postJson(
            '/api/v1/affectations-agents/'.$assignment['id'].'/valider'
        )->assertOk()
            ->assertJsonPath('data.statut', 'ACTIF')
            ->assertJsonPath('data.validateur_id', $admin->id);

        // L'utilisateur affecté consulte ses affectations.
        Sanctum::actingAs($assignedUser);

        $this->getJson('/api/v1/affectations-agents')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // L'utilisateur ne peut pas modifier lui-même son affectation.
        $this->patchJson('/api/v1/affectations-agents/'.$assignment['id'], [
            'statut' => 'TERMINEE',
        ])->assertStatus(405);

        $this->deleteJson('/api/v1/affectations-agents/'.$assignment['id'])
            ->assertStatus(405);

        // L'organisateur consulte les affectations de son événement.
        Sanctum::actingAs($organizer);

        $this->getJson('/api/v1/affectations-agents')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // L'administrateur affecte directement un autre utilisateur.
        $secondUser = User::factory()->create();

        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/affectations-agents', [
            'utilisateur_id' => $secondUser->id,
            'evenement_id' => $eventId,
        ])->assertCreated()
            ->assertJsonPath('data.utilisateur_id', $secondUser->id)
            ->assertJsonPath('data.statut', 'ACTIF');
    }

    public function test_assignment_can_be_requested_again_after_rejection_and_revocation(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');

        $eventId = $this->createEvent($organizer);
        $assignedUser = User::factory()->create();

        // Première demande.
        Sanctum::actingAs($organizer);

        $firstAssignment = $this->postJson('/api/v1/affectations-agents', [
            'utilisateur_id' => $assignedUser->id,
            'evenement_id' => $eventId,
        ])->assertCreated()
            ->assertJsonPath('data.statut', 'EN_ATTENTE')
            ->json('data');

        Sanctum::actingAs($admin);

        // Refus de la première demande.
        $this->postJson(
            '/api/v1/affectations-agents/'.$firstAssignment['id'].'/refuser',
            [
                'motif_refus' => 'Demande non retenue pour cet événement.',
            ]
        )->assertOk()
            ->assertJsonPath('data.statut', 'REFUSE')
            ->assertJsonPath(
                'data.motif_refus',
                'Demande non retenue pour cet événement.'
            )
            ->assertJsonPath('data.validateur_id', $admin->id);

        // Une nouvelle demande doit être possible après le refus.
        Sanctum::actingAs($organizer);

        $secondAssignment = $this->postJson('/api/v1/affectations-agents', [
            'utilisateur_id' => $assignedUser->id,
            'evenement_id' => $eventId,
        ])->assertCreated()
            ->assertJsonPath('data.statut', 'EN_ATTENTE')
            ->json('data');

        Sanctum::actingAs($admin);

        // Validation de la deuxième demande.
        $this->postJson(
            '/api/v1/affectations-agents/'.$secondAssignment['id'].'/valider'
        )->assertOk()
            ->assertJsonPath('data.statut', 'ACTIF')
            ->assertJsonPath('data.validateur_id', $admin->id);

        // Révocation de l'affectation active.
        $this->postJson(
            '/api/v1/affectations-agents/'.$secondAssignment['id'].'/revoquer'
        )->assertOk()
            ->assertJsonPath('data.statut', 'REVOQUE')
            ->assertJsonPath('data.validateur_id', $admin->id);

        // Une troisième demande doit être possible après la révocation.
        Sanctum::actingAs($organizer);

        $this->postJson('/api/v1/affectations-agents', [
            'utilisateur_id' => $assignedUser->id,
            'evenement_id' => $eventId,
        ])->assertCreated()
            ->assertJsonPath('data.statut', 'EN_ATTENTE');

        // Les trois enregistrements doivent être conservés.
        $this->assertDatabaseCount('affectations_agents', 3);

        $this->assertDatabaseHas('affectations_agents', [
            'id' => $firstAssignment['id'],
            'statut' => 'REFUSE',
            'motif_refus' => 'Demande non retenue pour cet événement.',
        ]);

        $this->assertDatabaseHas('affectations_agents', [
            'id' => $secondAssignment['id'],
            'statut' => 'REVOQUE',
        ]);
    }

    public function test_scan_history_is_read_only_and_limited_to_accessible_events(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');

        $eventId = $this->createEvent($organizer);
        $otherEventId = $this->createEvent($organizer);

        $agentUser = $this->userWithRole('AGENT');
        $agentId = $this->createAgent($agentUser);

        DB::table('affectations_agents')->insert([
            'agent_id' => $agentId,
            'evenement_id' => $eventId,
            'date_affectation' => now(),
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $ticketId = DB::table('billets')->insertGetId([
            'code_unique' => (string) Str::uuid(),
            'type_billet' => 'STANDARD',
            'statut' => 'UTILISE',
            'invitation_id' => $this->createInvitation($eventId),
            'date_generation' => now(),
            'date_utilisation' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $scanId = $this->createScan($eventId, $agentId, $ticketId);
        $otherScanId = $this->createScan($otherEventId, $agentId, $ticketId);

        Sanctum::actingAs($agentUser);

        $this->getJson('/api/v1/journaux-scans')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/journaux-scans/'.$scanId)->assertOk();

        $this->getJson('/api/v1/journaux-scans/'.$otherScanId)
            ->assertForbidden();

        $this->postJson('/api/v1/journaux-scans', [])
            ->assertStatus(405);

        Sanctum::actingAs($organizer);

        $this->getJson('/api/v1/journaux-scans')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    private function userWithRole(string $code): User
    {
        $user = User::factory()->create();

        $role = Role::query()->firstOrCreate(
            ['code' => $code],
            ['nom' => $code],
        );

        $user->roles()->attach($role);

        return $user;
    }

    private function createEvent(User $owner): int
    {
        $organization = Organisation::query()->create([
            'nom' => 'Organization '.$owner->id.'-'.Str::random(5),
            'utilisateur_responsable_id' => $owner->id,
        ]);

        $id = DB::table('evenements')->insertGetId([
            'nom' => 'Event '.$owner->id.'-'.Str::random(5),
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'statut' => 'BROUILLON',
            'organisation_id' => $organization->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->accorderDroits($id);

        return $id;
    }

    private function createAgent(User $user): int
    {
        return DB::table('agents')->insertGetId([
            'utilisateur_id' => $user->id,
            'type_agent' => 'SECURITE',
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createInvitation(int $eventId): int
    {
        return DB::table('invitations')->insertGetId([
            'reference' => 'INV-'.Str::uuid(),
            'evenement_id' => $eventId,
            'type_invitation' => 'STANDARD',
            'date_creation' => now(),
            'statut' => 'CREEE',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createScan(int $eventId, int $agentId, int $ticketId): int
    {
        return DB::table('journaux_scans')->insertGetId([
            'billet_id' => $ticketId,
            'agent_id' => $agentId,
            'evenement_id' => $eventId,
            'resultat' => 'ACCEPTE',
            'date_heure_scan' => now(),
            'created_at' => now(),
        ]);
    }

    private function createAgentServicesSchema(): void
    {
        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('prenom')->nullable();
            $table->string('email')->unique();
            $table->string('telephone', 20)->nullable()->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->string('statut')->default('ACTIF');
            $table->timestamps();
        });

        Schema::create('roles', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('code')->unique();
            $table->text('description')->nullable();
            $table->boolean('est_systeme')->default(false);
            $table->string('statut')->default('ACTIF');
            $table->timestamps();
        });

        Schema::create('role_user', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id');
            $table->foreignId('role_id');
            $table->timestamps();
            $table->unique(['user_id', 'role_id']);
        });

        Schema::create('organisations', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('type_organisation')->default('INDIVIDUELLE');
            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();
            $table->string('email')->nullable();
            $table->foreignId('utilisateur_responsable_id');
            $table->timestamps();
        });

        Schema::create('evenements', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('type_evenement');
            $table->dateTime('date_debut');
            $table->string('lieu');
            $table->string('statut')->default('BROUILLON');
            $table->foreignId('organisation_id');
            $table->timestamps();
        });

        Schema::create('agents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('utilisateur_id')->nullable()->unique();
            $table->string('type_agent');
            $table->string('statut')->default('ACTIF');
            $table->json('informations_complementaires')->nullable();
            $table->timestamps();
        });

        Schema::create('affectations_agents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('agent_id')->nullable();
            $table->foreignId('utilisateur_id')->nullable();
            $table->foreignId('demandeur_id')->nullable();
            $table->foreignId('validateur_id')->nullable();
            $table->foreignId('evenement_id');
            $table->dateTime('date_affectation');
            $table->dateTime('date_fin')->nullable();
            $table->dateTime('date_decision')->nullable();
            $table->text('motif_refus')->nullable();
            $table->dateTime('date_revocation')->nullable();
            $table->string('statut')->default('EN_ATTENTE');
            $table->timestamps();

            // Index historique conservé pour les affectations legacy.
            $table->unique(['agent_id', 'evenement_id']);
        });

        Schema::create('demandes_agents', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('evenement_id');
            $table->foreignId('utilisateur_id');
            $table->unsignedInteger('nombre_agents');
            $table->dateTime('date_debut');
            $table->dateTime('date_fin');
            $table->string('lieu_mission');
            $table->text('description_besoin')->nullable();
            $table->decimal('montant', 12, 2)->nullable();
            $table->char('devise', 3)->default('XAF');
            $table->string('statut')->default('EN_ATTENTE');
            $table->timestamps();
        });

        Schema::create('invitations', function (Blueprint $table): void {
            $table->id();
            $table->string('reference')->unique();
            $table->foreignId('evenement_id');
            $table->foreignId('modele_id')->nullable();
            $table->string('type_invitation');
            $table->string('canal_envoi')->nullable();
            $table->dateTime('date_creation')->nullable();
            $table->dateTime('date_envoi')->nullable();
            $table->string('statut')->default('CREEE');
            $table->json('personnalisation')->nullable();
            $table->json('configuration_snapshot')->nullable();
            $table->string('jeton_acces', 64)->nullable()->unique();
            $table->string('reponse_rsvp')->nullable();
            $table->dateTime('date_reponse')->nullable();
            $table->foreignId('modele_version_id')->nullable();
            $table->timestamps();
        });

        Schema::create('billets', function (Blueprint $table): void {
            $table->id();
            $table->uuid('code_unique')->unique();
            $table->string('type_billet');
            $table->string('statut');
            $table->foreignId('invitation_id');
            $table->dateTime('date_generation');
            $table->dateTime('date_utilisation')->nullable();
            $table->timestamps();
        });

        Schema::create('journaux_scans', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('billet_id')->nullable();
            $table->foreignId('agent_id')->nullable();
            $table->foreignId('utilisateur_id')->nullable();
            $table->foreignId('evenement_id');
            $table->string('resultat');
            $table->string('appareil')->nullable();
            $table->dateTime('date_heure_scan');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('paiements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('demande_agent_id')->nullable();
        });
    }
}
