<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commercial\Models\Pack;
use App\Modules\Identity\Models\Role;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccordeDesDroits;
use Tests\TestCase;

class CommercialApiTest extends TestCase
{
    use AccordeDesDroits;

    protected function setUp(): void
    {
        parent::setUp();

        $this->createCommercialSchema();
        $this->preparerTablesDroits();
    }

    public function test_organizer_orders_an_active_pack_for_an_owned_event(): void
    {
        $admin = $this->userWithRole('ADMIN');
        Sanctum::actingAs($admin);

        $pack = $this->postJson('/api/v1/packs', [
            'nom' => 'Starter',
            'quota_invitations' => 100,
            'nb_agents_autorises' => 2,
            'prix' => 25000,
        ])->assertCreated()->json('data');

        $this->assertSame('XAF', $pack['devise']);
        $this->assertSame('ACTIF', $pack['statut']);

        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        Sanctum::actingAs($organizer);

        $orderResponse = $this->postJson('/api/v1/commandes', [
            'evenement_id' => $eventId,
            'pack_id' => $pack['id'],
            'montant' => 1,
            'statut' => 'PAYEE',
        ])->assertCreated();

        $orderResponse
            ->assertJsonPath('data.utilisateur_id', $organizer->id)
            ->assertJsonPath('data.type_commande', 'ACHAT_PACK')
            ->assertJsonPath('data.quota_invitations', 100)
            ->assertJsonPath('data.nb_agents_autorises', 2)
            ->assertJsonPath('data.montant', '25000.00')
            ->assertJsonPath('data.statut', 'EN_ATTENTE');

        $orderId = $orderResponse->json('data.id');
        $this->patchJson('/api/v1/commandes/'.$orderId, [
            'statut' => 'PAYEE',
        ])->assertForbidden();
        $this->deleteJson('/api/v1/commandes/'.$orderId)->assertForbidden();
        $this->deleteJson('/api/v1/packs/'.$pack['id'])->assertForbidden();

        Sanctum::actingAs($admin);
        $this->deleteJson('/api/v1/packs/'.$pack['id'])->assertConflict();
        $this->assertDatabaseHas('commandes', ['id' => $orderId]);
    }

    public function test_organizer_cannot_order_for_another_organizations_event(): void
    {
        $admin = $this->userWithRole('ADMIN');
        Sanctum::actingAs($admin);
        $pack = Pack::query()->create([
            'nom' => 'Basic',
            'quota_invitations' => 10,
            'nb_agents_autorises' => 0,
            'prix' => 1000,
        ]);

        $owner = $this->userWithRole('ORGANISATEUR');
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($owner);
        Sanctum::actingAs($otherOrganizer);

        $this->postJson('/api/v1/commandes', [
            'evenement_id' => $eventId,
            'pack_id' => $pack->id,
        ])->assertUnprocessable();
    }

    public function test_admin_can_update_and_delete_a_pack(): void
    {
        $admin = $this->userWithRole('ADMIN');
        Sanctum::actingAs($admin);

        $pack = $this->postJson('/api/v1/packs', [
            'nom' => 'Old Pack',
            'quota_invitations' => 10,
            'prix' => 500,
        ])->assertCreated()->json('data');

        $this->patchJson('/api/v1/packs/'.$pack['id'], [
            'nom' => 'New Pack',
            'prix' => 750,
        ])->assertOk()
            ->assertJsonPath('data.nom', 'New Pack')
            ->assertJsonPath('data.prix', '750.00');

        $this->deleteJson('/api/v1/packs/'.$pack['id'])->assertNoContent();
    }

    public function test_admin_can_manage_manual_orders_but_cannot_delete_paid_orders(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        Sanctum::actingAs($admin);

        $order = $this->postJson('/api/v1/commandes', [
            'reference' => 'MANUAL-ORDER-001',
            'utilisateur_id' => $organizer->id,
            'evenement_id' => $eventId,
            'type_commande' => 'EXTENSION',
            'quota_invitations' => 50,
            'nb_agents_autorises' => 1,
            'montant' => 10000,
            'devise' => 'XAF',
            'statut' => 'EN_ATTENTE',
            'date_commande' => '2026-12-14 12:00:00',
        ])->assertCreated()->json('data');

        // Le statut PAYEE ne s'écrit plus à la main (voir PaiementService).
        $this->patchJson('/api/v1/commandes/'.$order['id'], [
            'statut' => 'PAYEE',
        ])->assertUnprocessable()->assertJsonValidationErrors('statut');
        DB::table('commandes')->where('id', $order['id'])->update(['statut' => 'PAYEE']);

        DB::table('paiements')->insert(['commande_id' => $order['id']]);
        $this->deleteJson('/api/v1/commandes/'.$order['id'])->assertConflict();
        DB::table('paiements')->where('commande_id', $order['id'])->delete();
        $this->deleteJson('/api/v1/commandes/'.$order['id'])->assertNoContent();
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
            'nom' => 'Organization '.$owner->id,
            'utilisateur_responsable_id' => $owner->id,
        ]);

        return DB::table('evenements')->insertGetId([
            'nom' => 'Event '.$owner->id,
            'type_evenement' => 'CONCERT',
            'date_debut' => '2027-01-10 18:00:00',
            'lieu' => 'Douala',
            'statut' => 'BROUILLON',
            'organisation_id' => $organization->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createCommercialSchema(): void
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

        Schema::create('packs', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->text('description')->nullable();
            $table->unsignedInteger('quota_invitations');
            $table->unsignedInteger('nb_agents_autorises')->default(0);
            $table->decimal('prix', 12, 2);
            $table->char('devise', 3)->default('XAF');
            $table->string('statut')->default('ACTIF');
            $table->timestamps();
        });

        Schema::create('commandes', function (Blueprint $table): void {
            $table->id();
            $table->string('reference')->unique();
            $table->foreignId('utilisateur_id');
            $table->foreignId('evenement_id');
            $table->foreignId('pack_id')->nullable();
            $table->string('type_commande');
            $table->unsignedInteger('quota_invitations');
            $table->unsignedInteger('nb_agents_autorises')->default(0);
            $table->decimal('montant', 12, 2);
            $table->char('devise', 3)->default('XAF');
            $table->string('statut')->default('EN_ATTENTE');
            $table->dateTime('date_commande');
            $table->timestamps();
        });

        Schema::create('paiements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('commande_id')->nullable();
        });
    }
}
