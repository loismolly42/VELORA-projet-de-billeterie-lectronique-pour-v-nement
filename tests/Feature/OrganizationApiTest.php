<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrganizationApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createOrganizationSchema();
    }

    public function test_organizer_can_manage_only_their_own_organizations(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        Sanctum::actingAs($organizer);

        $created = $this->postJson('/api/v1/organisations', [
            'nom' => 'Velora Events',
            'type_organisation' => 'ENTREPRISE',
        ])->assertCreated();

        $organizationId = $created->json('data.id');
        $this->assertSame(
            $organizer->id,
            $created->json('data.utilisateur_responsable_id'),
        );

        $this->patchJson('/api/v1/organisations/'.$organizationId, [
            'nom' => 'Velora Events Updated',
        ])->assertOk()->assertJsonPath('data.nom', 'Velora Events Updated');

        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        Sanctum::actingAs($otherOrganizer);

        $this->getJson('/api/v1/organisations/'.$organizationId)->assertForbidden();
        $this->getJson('/api/v1/organisations')->assertJsonCount(0, 'data');
        $this->deleteJson('/api/v1/organisations/'.$organizationId)->assertForbidden();

        Sanctum::actingAs($organizer);
        DB::table('evenements')->insert(['organisation_id' => $organizationId]);
        $this->deleteJson('/api/v1/organisations/'.$organizationId)->assertConflict();
        DB::table('evenements')->where('organisation_id', $organizationId)->delete();
        $this->deleteJson('/api/v1/organisations/'.$organizationId)->assertNoContent();
    }

    public function test_admin_can_create_an_organization_for_an_explicit_responsible_user(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $responsible = User::factory()->create();
        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/organisations', [
            'nom' => 'Admin Managed',
            'utilisateur_responsable_id' => $responsible->id,
        ])->assertCreated()
            ->assertJsonPath('data.utilisateur_responsable_id', $responsible->id);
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

    private function createOrganizationSchema(): void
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
            $table->foreignId('organisation_id');
        });
    }
}
