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

class GuestManagementApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createGuestSchema();
    }

    public function test_organizer_can_manage_guests_only_for_owned_events(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        $otherEventId = $this->createEvent($otherOrganizer);
        Sanctum::actingAs($organizer);

        $response = $this->postJson('/api/v1/invites', [
            'nom' => 'Doe',
            'prenom' => 'Jane',
            'email' => 'jane@example.test',
            'evenement_id' => $eventId,
        ])->assertCreated();

        $inviteId = $response->json('data.id');
        $this->assertSame('ACTIF', $response->json('data.statut'));

        $this->patchJson('/api/v1/invites/'.$inviteId, [
            'telephone' => '670000000',
        ])->assertOk()->assertJsonPath('data.telephone', '670000000');

        $this->postJson('/api/v1/invites', [
            'nom' => 'Unauthorized',
            'evenement_id' => $otherEventId,
        ])->assertUnprocessable();

        Sanctum::actingAs($otherOrganizer);
        $this->getJson('/api/v1/invites/'.$inviteId)->assertForbidden();

        Sanctum::actingAs($organizer);
        DB::table('billets')->insert(['invite_id' => $inviteId]);
        $anotherEventId = $this->createEvent($organizer);
        $this->patchJson('/api/v1/invites/'.$inviteId, [
            'evenement_id' => $anotherEventId,
        ])->assertConflict();
        $this->assertDatabaseHas('invites', [
            'id' => $inviteId,
            'evenement_id' => $eventId,
        ]);
        $this->deleteJson('/api/v1/invites/'.$inviteId)->assertConflict();
        DB::table('billets')->where('invite_id', $inviteId)->delete();
        $this->deleteJson('/api/v1/invites/'.$inviteId)->assertNoContent();
    }

    public function test_assigned_agent_can_read_guests_but_cannot_change_them(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $inviteId = DB::table('invites')->insertGetId([
            'nom' => 'Guest',
            'statut' => 'ACTIF',
            'evenement_id' => $eventId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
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

        $this->getJson('/api/v1/invites/'.$inviteId)->assertOk();
        $this->patchJson('/api/v1/invites/'.$inviteId, [
            'nom' => 'Agent must not update',
        ])->assertForbidden();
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
        $organisation = Organisation::query()->create([
            'nom' => 'Organization '.$owner->id,
            'utilisateur_responsable_id' => $owner->id,
        ]);

        return DB::table('evenements')->insertGetId([
            'nom' => 'Event '.$owner->id,
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'statut' => 'BROUILLON',
            'organisation_id' => $organisation->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createGuestSchema(): void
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

        Schema::create('billets', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invite_id')->nullable();
        });
    }
}

