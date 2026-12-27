<?php

namespace Tests\Feature;

use App\Modules\Commercial\Models\DemandeAcces;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DemandeAccesApiTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('demandes_acces', function (Blueprint $table): void {
            $table->id();
            $table->string('reference')->nullable()->unique();
            $table->string('prenom', 100);
            $table->string('nom', 100);
            $table->string('email');
            $table->string('whatsapp', 30);
            $table->string('ville_pays_residence');
            $table->string('source_decouverte')->nullable();
            $table->string('source_decouverte_precision')->nullable();
            $table->string('nom_evenement');
            $table->string('type_evenement');
            $table->string('type_evenement_precision')->nullable();
            $table->string('duree_evenement');
            $table->date('date_evenement');
            $table->date('date_fin_evenement')->nullable();
            $table->time('heure_debut')->nullable();
            $table->time('heure_fin')->nullable();
            $table->string('pays_evenement');
            $table->string('ville_evenement');
            $table->string('lieu_reception');
            $table->unsignedInteger('nombre_invites');
            $table->json('services');
            $table->unsignedSmallInteger('nombre_agents')->nullable();
            $table->boolean('demande_conseil')->default(false);
            $table->string('budget_estimatif')->default('NON_PRECISE');
            $table->text('besoins_particuliers')->nullable();
            $table->text('commentaires')->nullable();
            $table->string('statut')->default('NOUVELLE');
            $table->char('langue', 2)->default('fr');
            $table->timestamps();
        });
    }

    public function test_visitor_submits_an_access_request_without_an_account(): void
    {
        $response = $this->postJson('/api/v1/demandes-acces', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.statut', 'NOUVELLE')
            ->assertJsonPath('data.nom_evenement', 'Mariage Nadia & Samuel');

        $this->assertMatchesRegularExpression(
            '/^VLR-\d{4}-\d{4}$/',
            $response->json('data.reference'),
        );

        // Aucune donnée personnelle n'est renvoyée par l'endpoint public.
        $response->assertJsonMissingPath('data.email');
        $this->assertDatabaseHas('demandes_acces', [
            'email' => 'nadia.kone@exemple.com',
            'statut' => 'NOUVELLE',
            'langue' => 'en',
        ]);
        $this->assertSame(
            ['INVITATIONS_NUMERIQUES', 'BILLETS_QR'],
            DemandeAcces::query()->firstOrFail()->services,
        );
    }

    public function test_required_fields_are_validated(): void
    {
        $this->postJson('/api/v1/demandes-acces', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'prenom', 'nom', 'email', 'whatsapp', 'ville_pays_residence', 'nom_evenement',
                'type_evenement', 'duree_evenement', 'date_evenement', 'pays_evenement',
                'ville_evenement', 'lieu_reception', 'nombre_invites', 'services',
            ]);
    }

    public function test_multi_day_event_requires_an_end_date_after_the_start(): void
    {
        $this->postJson('/api/v1/demandes-acces', $this->payload([
            'duree_evenement' => 'PLUSIEURS_JOURS',
        ]))->assertUnprocessable()->assertJsonValidationErrors(['date_fin_evenement']);

        $this->postJson('/api/v1/demandes-acces', $this->payload([
            'duree_evenement' => 'PLUSIEURS_JOURS',
            'date_fin_evenement' => now()->addDays(10)->toDateString(),
        ]))->assertUnprocessable()->assertJsonValidationErrors(['date_fin_evenement']);

        $this->postJson('/api/v1/demandes-acces', $this->payload([
            'duree_evenement' => 'PLUSIEURS_JOURS',
            'date_fin_evenement' => now()->addDays(32)->toDateString(),
        ]))->assertCreated();
    }

    public function test_past_dates_unknown_services_and_small_guest_lists_are_rejected(): void
    {
        $this->postJson('/api/v1/demandes-acces', $this->payload([
            'date_evenement' => now()->subDay()->toDateString(),
            'services' => ['INVITATIONS_NUMERIQUES', 'SERVICE_INCONNU'],
            'nombre_invites' => 5,
        ]))->assertUnprocessable()->assertJsonValidationErrors([
            'date_evenement', 'services.1', 'nombre_invites',
        ]);
    }

    public function test_an_empty_service_list_is_accepted_when_advice_is_requested(): void
    {
        $this->postJson('/api/v1/demandes-acces', $this->payload([
            'services' => [],
            'demande_conseil' => true,
        ]))->assertCreated();

        $this->assertTrue(DemandeAcces::query()->firstOrFail()->demande_conseil);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'prenom' => 'Nadia',
            'nom' => 'Koné',
            'email' => 'nadia.kone@exemple.com',
            'whatsapp' => '+237 6 99 00 00 00',
            'ville_pays_residence' => 'Douala, Cameroun',
            'source_decouverte' => 'INSTAGRAM',
            'nom_evenement' => 'Mariage Nadia & Samuel',
            'type_evenement' => 'MARIAGE',
            'duree_evenement' => 'UNE_JOURNEE',
            'date_evenement' => now()->addMonth()->toDateString(),
            'heure_debut' => '18:00',
            'heure_fin' => '02:00',
            'pays_evenement' => 'Cameroun',
            'ville_evenement' => 'Douala',
            'lieu_reception' => 'Hôtel Akwa Palace',
            'nombre_invites' => 350,
            'services' => ['INVITATIONS_NUMERIQUES', 'BILLETS_QR'],
            'budget_estimatif' => 'NON_PRECISE',
            'langue' => 'en',
            ...$overrides,
        ];
    }
}
