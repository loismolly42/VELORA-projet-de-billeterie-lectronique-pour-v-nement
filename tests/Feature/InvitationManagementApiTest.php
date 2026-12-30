<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccordeDesDroits;
use Tests\TestCase;

class InvitationManagementApiTest extends TestCase
{
    use AccordeDesDroits;

    protected function setUp(): void
    {
        parent::setUp();

        $this->createInvitationSchema();
        $this->preparerTablesDroits();
    }

    public function test_admin_manages_templates_and_organizer_issues_snapshot_invitations(): void
    {
        $admin = $this->userWithRole('ADMIN');
        Sanctum::actingAs($admin);

        $template = $this->postJson('/api/v1/modeles-invitations', [
            'nom' => 'Elegant',
            'fichier_fond' => 'templates/elegant.png',
            'configuration' => ['theme' => 'blue'],
        ])->assertCreated()->json('data');

        $this->patchJson('/api/v1/modeles-invitations/'.$template['id'], [
            'description' => 'Invitation Ã©lÃ©gante',
        ])->assertOk()->assertJsonPath('data.description', 'Invitation Ã©lÃ©gante');

        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        Sanctum::actingAs($organizer);

        $response = $this->postJson('/api/v1/invitations', [
            'evenement_id' => $eventId,
            'modele_id' => $template['id'],
            'type_invitation' => 'VIP',
            'personnalisation' => ['name' => 'Jane'],
        ])->assertCreated();

        $invitationId = $response->json('data.id');
        $response
            ->assertJsonPath('data.statut', 'CREEE')
            ->assertJsonPath('data.configuration_snapshot.theme', 'blue');
        $this->assertNotEmpty($response->json('data.reference'));

        $this->patchJson('/api/v1/invitations/'.$invitationId, [
            'statut' => 'ANNULEE',
        ])->assertUnprocessable();

        Sanctum::actingAs($admin);
        $this->deleteJson('/api/v1/modeles-invitations/'.$template['id'])->assertConflict();

        Sanctum::actingAs($organizer);
        $this->patchJson('/api/v1/invitations/'.$invitationId, [
            'canal_envoi' => 'EMAIL',
        ])->assertOk()->assertJsonPath('data.canal_envoi', 'EMAIL');

        DB::table('billets')->insert(['invitation_id' => $invitationId]);
        $this->deleteJson('/api/v1/invitations/'.$invitationId)->assertConflict();
        DB::table('billets')->where('invitation_id', $invitationId)->delete();
        $this->deleteJson('/api/v1/invitations/'.$invitationId)->assertNoContent();

        Sanctum::actingAs($admin);
        $this->deleteJson('/api/v1/modeles-invitations/'.$template['id'])->assertNoContent();
    }

    public function test_agent_can_only_read_invitations_for_assigned_events(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $invitationId = DB::table('invitations')->insertGetId([
            'reference' => 'INV-AGENT-001',
            'evenement_id' => $eventId,
            'type_invitation' => 'STANDARD',
            'date_creation' => now(),
            'statut' => 'CREEE',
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

        $this->getJson('/api/v1/invitations/'.$invitationId)->assertOk();
        $this->patchJson('/api/v1/invitations/'.$invitationId, [
            'canal_envoi' => 'SMS',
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

        $id = DB::table('evenements')->insertGetId([
            'nom' => 'Event '.$owner->id,
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'statut' => 'BROUILLON',
            'organisation_id' => $organisation->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $this->accorderDroits($id);

        return $id;
    }

    private function createInvitationSchema(): void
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

        Schema::create('modeles_invitations', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->text('description')->nullable();
            $table->string('fichier_fond')->nullable();
            $table->json('configuration')->nullable();
            $table->string('statut')->default('ACTIF');
            $table->foreignId('version_publiee_id')->nullable();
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
            $table->foreignId('invitation_id');
            $table->foreignId('invite_id')->nullable();
            $table->string('type_billet')->default('STANDARD');
            $table->string('statut')->default('VALIDE');
        });
    }
}
