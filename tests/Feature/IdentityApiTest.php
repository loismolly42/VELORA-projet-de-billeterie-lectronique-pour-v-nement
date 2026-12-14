<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class IdentityApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createIdentitySchema();
    }

    public function test_registration_creates_a_token_without_assigning_a_role(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'nom' => 'Doe',
            'prenom' => 'Jane',
            'email' => 'jane@example.test',
            'password' => 'password-123',
            'password_confirmation' => 'password-123',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('user.nom', 'Doe')
            ->assertJsonMissingPath('user.password')
            ->assertJsonStructure(['token']);

        $user = User::query()->where('email', 'jane@example.test')->firstOrFail();

        $this->assertSame(0, $user->roles()->count());
        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $user->id,
            'name' => 'velora-api',
        ]);
    }

    public function test_identity_crud_requires_an_active_admin_role(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/users')->assertForbidden();
    }

    public function test_inactive_accounts_cannot_login(): void
    {
        User::factory()->create([
            'email' => 'inactive@example.test',
            'statut' => 'SUSPENDU',
        ]);

        $this->postJson('/api/v1/login', [
            'identifiant' => 'inactive@example.test',
            'password' => 'password',
        ])->assertUnprocessable();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_can_create_permissions_roles_and_assign_roles_to_users(): void
    {
        $admin = User::factory()->create();
        $adminRole = Role::query()->create([
            'nom' => 'Administrateur',
            'code' => 'ADMIN',
        ]);
        $admin->roles()->attach($adminRole);
        Sanctum::actingAs($admin);

        $permissionResponse = $this->postJson('/api/v1/permissions', [
            'nom' => 'Créer les événements',
            'code' => 'EVENT_CREATE',
            'module' => 'EventManagement',
        ]);

        $permissionResponse->assertCreated()->assertJsonPath('data.code', 'EVENT_CREATE');
        $permissionId = $permissionResponse->json('data.id');

        $roleResponse = $this->postJson('/api/v1/roles', [
            'nom' => 'Gestionnaire',
            'code' => 'GESTIONNAIRE',
            'permission_ids' => [$permissionId],
        ]);

        $roleResponse->assertCreated()->assertJsonPath('data.code', 'GESTIONNAIRE');

        $userResponse = $this->postJson('/api/v1/users', [
            'nom' => 'Smith',
            'email' => 'smith@example.test',
            'password' => 'password-123',
            'password_confirmation' => 'password-123',
            'role_ids' => [$roleResponse->json('data.id')],
        ]);

        $userResponse->assertCreated()->assertJsonPath('data.roles.0.code', 'GESTIONNAIRE');
    }

    public function test_system_roles_cannot_be_deleted(): void
    {
        $admin = User::factory()->create();
        $adminRole = Role::query()->create([
            'nom' => 'Administrateur',
            'code' => 'ADMIN',
        ]);
        DB::table('roles')->where('id', $adminRole->id)->update(['est_systeme' => true]);
        $adminRole->refresh();
        $admin->roles()->attach($adminRole);
        Sanctum::actingAs($admin);

        $this->deleteJson('/api/v1/roles/'.$adminRole->id)->assertForbidden();
        $this->assertDatabaseHas('roles', ['id' => $adminRole->id]);
    }

    public function test_last_active_admin_cannot_be_deleted(): void
    {
        $admin = $this->createAdmin();
        Sanctum::actingAs($admin);

        $this->deleteJson('/api/v1/users/'.$admin->id)->assertConflict();
        $this->assertModelExists($admin);
    }

    public function test_users_with_restricting_domain_records_cannot_be_deleted(): void
    {
        $admin = $this->createAdmin();
        $organizer = User::factory()->create();
        DB::table('organisations')->insert([
            'nom' => 'Protected organization',
            'type_organisation' => 'INDIVIDUELLE',
            'utilisateur_responsable_id' => $organizer->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        Sanctum::actingAs($admin);

        $this->deleteJson('/api/v1/users/'.$organizer->id)->assertConflict();
        $this->assertModelExists($organizer);
    }

    public function test_admin_can_update_and_delete_users_roles_and_permissions(): void
    {
        $admin = $this->createAdmin();
        Sanctum::actingAs($admin);

        $permission = $this->postJson('/api/v1/permissions', [
            'nom' => 'Consulter les billets',
            'code' => 'TICKET_VIEW',
            'module' => 'Ticketing',
        ])->assertCreated()->json('data');

        $this->putJson('/api/v1/permissions/'.$permission['id'], [
            'nom' => 'Lire les billets',
            'code' => 'TICKET_READ',
        ])->assertOk()->assertJsonPath('data.code', 'TICKET_READ');

        $role = $this->postJson('/api/v1/roles', [
            'nom' => 'Contrôleur',
            'code' => 'CONTROLEUR',
            'permission_ids' => [$permission['id']],
        ])->assertCreated()->json('data');

        $this->patchJson('/api/v1/roles/'.$role['id'], [
            'nom' => 'Contrôleur de billets',
            'permission_ids' => [],
        ])->assertOk()->assertJsonPath('data.nom', 'Contrôleur de billets');

        $user = $this->postJson('/api/v1/users', [
            'nom' => 'Brown',
            'email' => 'brown@example.test',
            'password' => 'password-123',
            'password_confirmation' => 'password-123',
            'role_ids' => [$role['id']],
        ])->assertCreated()->json('data');

        $this->patchJson('/api/v1/users/'.$user['id'], [
            'nom' => 'Brown Updated',
            'role_ids' => [],
        ])->assertOk()->assertJsonPath('data.nom', 'Brown Updated');

        $this->deleteJson('/api/v1/users/'.$user['id'])->assertNoContent();
        $this->deleteJson('/api/v1/roles/'.$role['id'])->assertNoContent();
        $this->deleteJson('/api/v1/permissions/'.$permission['id'])->assertNoContent();
    }

    private function createAdmin(): User
    {
        $admin = User::factory()->create();
        $adminRole = Role::query()->create([
            'nom' => 'Administrateur',
            'code' => 'ADMIN',
        ]);
        $admin->roles()->attach($adminRole);

        return $admin;
    }

    private function createIdentitySchema(): void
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

        Schema::create('permissions', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('code')->unique();
            $table->string('module');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('role_user', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id');
            $table->foreignId('role_id');
            $table->timestamps();
            $table->unique(['user_id', 'role_id']);
        });

        Schema::create('permission_role', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('role_id');
            $table->foreignId('permission_id');
            $table->timestamps();
            $table->unique(['role_id', 'permission_id']);
        });

        Schema::create('personal_access_tokens', function (Blueprint $table): void {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('organisations', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('type_organisation');
            $table->foreignId('utilisateur_responsable_id');
            $table->timestamps();
        });

        foreach (['commandes', 'demandes_agents', 'paiements'] as $tableName) {
            Schema::create($tableName, function (Blueprint $table): void {
                $table->id();
                $table->foreignId('utilisateur_id');
            });
        }
    }
}
