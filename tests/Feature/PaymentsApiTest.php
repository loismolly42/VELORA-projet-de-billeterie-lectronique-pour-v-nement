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

class PaymentsApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createPaymentsSchema();
    }

    public function test_organizer_reads_only_payments_for_owned_events_and_sensitive_provider_data_is_hidden(): void
    {
        $organizer = $this->userWithRole('ORGANISATEUR');
        $otherOrganizer = $this->userWithRole('ORGANISATEUR');
        $ownEventId = $this->createEvent($organizer);
        $otherEventId = $this->createEvent($otherOrganizer);
        $ownOrderId = $this->createOrder($organizer, $ownEventId);
        $otherOrderId = $this->createOrder($otherOrganizer, $otherEventId);
        $ownPaymentId = $this->createPayment($organizer, $ownOrderId);
        $otherPaymentId = $this->createPayment($otherOrganizer, $otherOrderId);
        Sanctum::actingAs($organizer);

        $this->getJson('/api/v1/paiements')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $ownPaymentId)
            ->assertJsonMissingPath('data.0.donnees_prestataire');
        $this->getJson('/api/v1/paiements/'.$ownPaymentId)->assertOk();
        $this->getJson('/api/v1/paiements/'.$otherPaymentId)->assertForbidden();
        $this->postJson('/api/v1/paiements', [])->assertStatus(405);
        $this->deleteJson('/api/v1/paiements/'.$ownPaymentId)->assertStatus(405);
    }

    public function test_admin_reads_all_payments_including_provider_payload(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');
        $eventId = $this->createEvent($organizer);
        $orderId = $this->createOrder($organizer, $eventId);
        $paymentId = $this->createPayment($organizer, $orderId);
        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/paiements')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.donnees_prestataire.provider_status', 'settled');
        $this->getJson('/api/v1/paiements/'.$paymentId)->assertOk();
    }

    public function test_agents_cannot_read_payment_records(): void
    {
        $agent = $this->userWithRole('AGENT');
        Sanctum::actingAs($agent);

        $this->getJson('/api/v1/paiements')->assertForbidden();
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

    private function createOrder(User $user, int $eventId): int
    {
        return DB::table('commandes')->insertGetId([
            'reference' => 'ORDER-'.$user->id.'-'.$eventId,
            'utilisateur_id' => $user->id,
            'evenement_id' => $eventId,
            'type_commande' => 'ACHAT_PACK',
            'quota_invitations' => 100,
            'nb_agents_autorises' => 2,
            'montant' => 25000,
            'devise' => 'XAF',
            'statut' => 'PAYEE',
            'date_commande' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createPayment(User $user, int $orderId): int
    {
        return DB::table('paiements')->insertGetId([
            'commande_id' => $orderId,
            'utilisateur_id' => $user->id,
            'montant' => 25000,
            'devise' => 'XAF',
            'methode' => 'MOBILE_MONEY',
            'reference_transaction' => 'TX-'.$user->id.'-'.$orderId,
            'statut' => 'PAYE',
            'date_paiement' => now(),
            'donnees_prestataire' => json_encode(['provider_status' => 'settled']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createPaymentsSchema(): void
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

        Schema::create('paiements', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('commande_id')->nullable();
            $table->foreignId('demande_agent_id')->nullable();
            $table->foreignId('utilisateur_id');
            $table->decimal('montant', 12, 2);
            $table->char('devise', 3)->default('XAF');
            $table->string('methode');
            $table->string('reference_transaction')->nullable()->unique();
            $table->string('statut')->default('EN_ATTENTE');
            $table->dateTime('date_paiement')->nullable();
            $table->json('donnees_prestataire')->nullable();
            $table->timestamps();
        });
    }
}
