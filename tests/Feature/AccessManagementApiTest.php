<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AccessManagementApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createAccessManagementSchema();
    }

    public function test_users_read_only_their_own_action_history_and_cannot_modify_it(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $otherUser = $this->userWithRole('AGENT');
        $ownActionId = $this->createAction($organizer, 'EVENEMENT', 'CREATION');
        $otherActionId = $this->createAction($otherUser, 'IDENTITY', 'CONNEXION');
        Sanctum::actingAs($organizer);

        $this->getJson('/api/v1/historique-actions?module=EVENEMENT')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.module', 'EVENEMENT')
            ->assertJsonPath('data.0.nouvelles_valeurs.statut', 'PUBLIE');
        $this->getJson('/api/v1/historique-actions/'.$ownActionId)->assertOk();
        $this->getJson('/api/v1/historique-actions/'.$otherActionId)->assertForbidden();
        $this->postJson('/api/v1/historique-actions', [
            'action' => 'FALSIFICATION',
        ])->assertStatus(405);
        $this->deleteJson('/api/v1/historique-actions/'.$ownActionId)->assertStatus(405);
    }

    public function test_admin_can_read_all_action_history_and_filter_by_dates(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $firstUser = $this->userWithRole('ORGANISATEUR');
        $secondUser = $this->userWithRole('AGENT');
        $todayActionId = $this->createAction($firstUser, 'EVENT', 'UPDATE');
        $pastActionId = DB::table('historique_actions')->insertGetId([
            'user_id' => $secondUser->id,
            'action' => 'LOGIN',
            'module' => 'IDENTITY',
            'created_at' => now()->subDays(3),
        ]);
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/historique-actions?date_debut='.now()->subDay()->toDateString())
            ->assertOk()
            ->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/historique-actions/'.$pastActionId)->assertOk();
        $this->assertNotSame($todayActionId, $pastActionId);
    }

    public function test_agent_can_read_only_their_own_action_history(): void
    {
        $agent = $this->userWithRole('AGENT');
        $organizer = $this->userWithRole('ORGANISATEUR');
        $agentActionId = $this->createAction($agent, 'ACCESS', 'SCAN');
        $otherActionId = $this->createAction($organizer, 'ACCESS', 'SCAN');
        Sanctum::actingAs($agent);

        $this->getJson('/api/v1/historique-actions')
            ->assertOk()
            ->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/historique-actions/'.$otherActionId)->assertForbidden();
        $this->getJson('/api/v1/historique-actions/'.$agentActionId)->assertOk();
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

    private function createAction(User $user, string $module, string $action): int
    {
        return DB::table('historique_actions')->insertGetId([
            'user_id' => $user->id,
            'action' => $action,
            'module' => $module,
            'entite_type' => 'App\\Models\\Evenement',
            'entite_id' => 1,
            'description' => 'Action de test',
            'anciennes_valeurs' => json_encode(['statut' => 'BROUILLON']),
            'nouvelles_valeurs' => json_encode(['statut' => 'PUBLIE']),
            'adresse_ip' => '127.0.0.1',
            'user_agent' => 'Test Agent',
            'created_at' => now(),
        ]);
    }

    private function createAccessManagementSchema(): void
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

        Schema::create('historique_actions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->nullable();
            $table->string('action');
            $table->string('module');
            $table->string('entite_type')->nullable();
            $table->unsignedBigInteger('entite_id')->nullable();
            $table->text('description')->nullable();
            $table->json('anciennes_valeurs')->nullable();
            $table->json('nouvelles_valeurs')->nullable();
            $table->string('adresse_ip', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }
}
