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

class TicketingApiTest extends TestCase
{
    use AccordeDesDroits;

    protected function setUp(): void
    {
        parent::setUp();

        $this->createTicketingSchema();
        $this->preparerTablesDroits();
    }

    public function test_organizer_creates_tickets_only_for_owned_events_and_admin_manages_them(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $invitationId = $this->createInvitation($eventId);
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        $otherEventId = $this->createEvent($otherOrganizer);
        $otherInvitationId = $this->createInvitation($otherEventId);
        Sanctum::actingAs($organizer);

        $ticket = $this->postJson('/api/v1/billets', [
            'invitation_id' => $invitationId,
            'type_billet' => 'VIP',
        ])->assertCreated()
            ->assertJsonPath('data.statut', 'VALIDE')
            ->json('data');

        $this->assertTrue(Str::isUuid($ticket['code_unique']));
        $this->assertNotEmpty($ticket['date_generation']);
        $this->assertDatabaseCount('billets', 1);
        $this->postJson('/api/v1/billets', [
            'invitation_id' => $otherInvitationId,
            'type_billet' => 'VIP',
        ])->assertUnprocessable();

        $this->getJson('/api/v1/billets')
            ->assertOk()
            ->assertJsonCount(1, 'data');
        $this->patchJson('/api/v1/billets/'.$ticket['id'], [
            'type_billet' => 'STANDARD',
        ])->assertForbidden();
        $this->deleteJson('/api/v1/billets/'.$ticket['id'])->assertForbidden();

        Sanctum::actingAs($this->userWithRole('ADMIN'));
        $this->patchJson('/api/v1/billets/'.$ticket['id'], [
            'type_billet' => 'STANDARD',
        ])->assertOk()->assertJsonPath('data.type_billet', 'STANDARD');
        $this->deleteJson('/api/v1/billets/'.$ticket['id'])->assertNoContent();
    }

    public function test_assigned_agent_scans_valid_ticket_once_and_cannot_scan_unassigned_event(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $invitationId = $this->createInvitation($eventId);
        $ticketId = $this->createTicket($invitationId);
        $unassignedEventId = $this->createEvent($organizer);
        $unassignedInvitationId = $this->createInvitation($unassignedEventId);
        $unassignedTicketId = $this->createTicket($unassignedInvitationId);
        $agent = $this->userWithRole('AGENT');
        $agentId = DB::table('agents')->insertGetId([
            'utilisateur_id' => $agent->id,
            'type_agent' => 'INTERNE',
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('affectations_agents')->insert([
            'agent_id' => $agentId,
            'evenement_id' => $eventId,
            'date_affectation' => now(),
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($agent);

        $this->postJson('/api/v1/billets/'.$ticketId.'/scan', ['appareil' => 'Porte A'])
            ->assertOk()
            ->assertJsonPath('resultat', 'ACCEPTE')
            ->assertJsonPath('billet.statut', 'UTILISE');
        $this->postJson('/api/v1/billets/'.$ticketId.'/scan')
            ->assertOk()
            ->assertJsonPath('resultat', 'DEJA_UTILISE');
        $this->postJson('/api/v1/billets/'.$unassignedTicketId.'/scan')
            ->assertForbidden();

        $this->assertDatabaseCount('journaux_scans', 2);
        $this->assertDatabaseHas('journaux_scans', [
            'billet_id' => $ticketId,
            'agent_id' => $agentId,
            'resultat' => 'ACCEPTE',
            'appareil' => 'Porte A',
        ]);
    }

    public function test_scanning_an_expired_ticket_logs_expiration_without_marking_it_used(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $invitationId = $this->createInvitation($eventId);
        $ticketId = $this->createTicket($invitationId, now()->subDay());
        $agent = $this->userWithRole('AGENT');
        $agentId = DB::table('agents')->insertGetId([
            'utilisateur_id' => $agent->id,
            'type_agent' => 'INTERNE',
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        DB::table('affectations_agents')->insert([
            'agent_id' => $agentId,
            'evenement_id' => $eventId,
            'date_affectation' => now(),
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($agent);

        $this->postJson('/api/v1/billets/'.$ticketId.'/scan')
            ->assertOk()
            ->assertJsonPath('resultat', 'EXPIRE')
            ->assertJsonPath('billet.statut', 'EXPIRE')
            ->assertJsonPath('billet.date_utilisation', null);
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

    private function createTicket(int $invitationId, mixed $expiration = null): int
    {
        return DB::table('billets')->insertGetId([
            'code_unique' => (string) Str::uuid(),
            'type_billet' => 'STANDARD',
            'statut' => 'VALIDE',
            'invitation_id' => $invitationId,
            'date_generation' => now(),
            'date_expiration' => $expiration,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createTicketingSchema(): void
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
            $table->foreignId('agent_id');
            $table->foreignId('evenement_id');
            $table->dateTime('date_affectation');
            $table->dateTime('date_fin')->nullable();
            $table->dateTime('date_decision')->nullable();
            $table->text('motif_refus')->nullable();
            $table->dateTime('date_revocation')->nullable();
            $table->string('statut')->default('EN_ATTENTE');
            $table->timestamps();
            $table->unique(['agent_id', 'evenement_id']);
        });

        Schema::create('invites', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('prenom')->nullable();
            $table->string('email')->nullable();
            $table->string('telephone')->nullable();
            $table->string('statut')->default('ACTIF');
            $table->foreignId('evenement_id');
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
            $table->string('qr_code')->nullable();
            $table->string('type_billet');
            $table->string('statut')->default('VALIDE');
            $table->foreignId('invitation_id');
            $table->foreignId('invite_id')->nullable();
            $table->dateTime('date_generation');
            $table->dateTime('date_utilisation')->nullable();
            $table->dateTime('date_expiration')->nullable();
            $table->timestamps();
        });

        Schema::create('journaux_scans', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('billet_id')->nullable();
            $table->foreignId('agent_id')->nullable();
            $table->foreignId('evenement_id');
            $table->string('resultat');
            $table->string('appareil')->nullable();
            $table->dateTime('date_heure_scan');
            $table->timestamp('created_at')->useCurrent();
        });
    }
}
