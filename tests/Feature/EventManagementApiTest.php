<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EventManagementApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createEventSchema();
    }

    public function test_organizer_can_manage_events_only_in_owned_organizations(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $organization = $this->createOrganization($organizer);
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        $otherOrganization = $this->createOrganization($otherOrganizer);
        Sanctum::actingAs($organizer);

        $response = $this->postJson('/api/v1/evenements', [
            'nom' => 'Concert Velora',
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'organisation_id' => $organization->id,
        ])->assertCreated();

        $eventId = $response->json('data.id');
        $this->assertSame('BROUILLON', $response->json('data.statut'));

        $this->postJson('/api/v1/evenements', [
            'nom' => 'Event not owned',
            'type_evenement' => 'CONFERENCE',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'organisation_id' => $otherOrganization->id,
        ])->assertUnprocessable();

        $this->patchJson('/api/v1/evenements/'.$eventId, [
            'nom' => 'Concert Updated',
        ])->assertOk()->assertJsonPath('data.nom', 'Concert Updated');

        $this->getJson('/api/v1/evenements/'.$eventId)->assertOk();
        Sanctum::actingAs($otherOrganizer);
        $this->getJson('/api/v1/evenements/'.$eventId)->assertForbidden();

        Sanctum::actingAs($organizer);
        DB::table('invites')->insert(['evenement_id' => $eventId]);
        $this->deleteJson('/api/v1/evenements/'.$eventId)->assertConflict();
        DB::table('invites')->where('evenement_id', $eventId)->delete();
        $this->deleteJson('/api/v1/evenements/'.$eventId)->assertNoContent();
    }

    public function test_agent_can_view_only_events_with_confirmed_assignments(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $organization = $this->createOrganization($organizer);
        $assignedEventId = $this->createEvent($organization);
        $otherEventId = $this->createEvent($organization);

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
            'evenement_id' => $assignedEventId,
            'date_affectation' => now(),
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($agent);

        $this->getJson('/api/v1/evenements/'.$assignedEventId)->assertOk();
        $this->getJson('/api/v1/evenements/'.$otherEventId)->assertForbidden();
        $this->putJson('/api/v1/evenements/'.$assignedEventId, [
            'nom' => 'Agent must not edit',
        ])->assertForbidden();
    }

    public function test_agent_access_requires_an_active_profile_and_assignment(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($this->createOrganization($organizer));
        $agent = $this->userWithRole('AGENT');
        $agentId = DB::table('agents')->insertGetId([
            'utilisateur_id' => $agent->id,
            'type_agent' => 'INTERNE',
            'statut' => 'INACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $assignmentId = DB::table('affectations_agents')->insertGetId([
            'agent_id' => $agentId,
            'evenement_id' => $eventId,
            'date_affectation' => now(),
            'statut' => 'ACTIF',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($agent);

        $this->getJson('/api/v1/evenements/'.$eventId)->assertForbidden();
        $this->getJson('/api/v1/evenements')->assertJsonCount(0, 'data');

        DB::table('agents')->where('id', $agentId)->update(['statut' => 'ACTIF']);
        DB::table('affectations_agents')->where('id', $assignmentId)->update([
            'statut' => 'TERMINEE',
        ]);

        $this->getJson('/api/v1/evenements/'.$eventId)->assertForbidden();
        $this->getJson('/api/v1/evenements')->assertJsonCount(0, 'data');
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

    private function createOrganization(User $owner): Organisation
    {
        return Organisation::query()->create([
            'nom' => 'Organization '.$owner->id,
            'utilisateur_responsable_id' => $owner->id,
        ]);
    }

    private function createEvent(Organisation $organisation): int
    {
        return DB::table('evenements')->insertGetId([
            'nom' => 'Event '.uniqid(),
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'statut' => 'BROUILLON',
            'organisation_id' => $organisation->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createEventSchema(): void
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
            $table->text('description')->nullable();
            $table->string('type_evenement');
            $table->dateTime('date_debut');
            $table->dateTime('date_fin')->nullable();
            $table->string('lieu');
            $table->text('adresse')->nullable();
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
            $table->unique(['agent_id', 'evenement_id']);
        });

        foreach (['commandes', 'invites', 'invitations', 'demandes_agents', 'journaux_scans'] as $tableName) {
            Schema::create($tableName, function (Blueprint $table): void {
                $table->id();
                $table->foreignId('evenement_id')->nullable();
            });
        }
    }
}

