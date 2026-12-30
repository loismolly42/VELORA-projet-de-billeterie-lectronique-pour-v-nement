<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Lecture d'un utilisateur et refus des scans d'un événement annulé, vérifiés
 * par des appels directs à l'API sur le schéma des vraies migrations.
 */
class AnnulationEtUtilisateurApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $agent;

    private int $evenement;

    private int $billet;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = $this->utilisateur('ADMIN');
        $this->agent = $this->utilisateur('AGENT');
        $organisation = DB::table('organisations')->insertGetId([
            'nom' => 'Organisation',
            'utilisateur_responsable_id' => $this->utilisateur('ORGANISATEUR')->id,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->evenement = DB::table('evenements')->insertGetId([
            'nom' => 'Mariage', 'type_evenement' => 'MARIAGE', 'date_debut' => now()->addMonth(),
            'lieu' => 'Douala', 'statut' => 'ACTIF', 'organisation_id' => $organisation,
            'created_at' => now(), 'updated_at' => now(),
        ]);
        DB::table('affectations_agents')->insert([
            'evenement_id' => $this->evenement, 'utilisateur_id' => $this->agent->id,
            'statut' => 'ACTIF', 'date_affectation' => now(), 'created_at' => now(), 'updated_at' => now(),
        ]);
        $invitation = DB::table('invitations')->insertGetId([
            'evenement_id' => $this->evenement, 'reference' => (string) Str::ulid(),
            'type_invitation' => 'STANDARD', 'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->billet = DB::table('billets')->insertGetId([
            'invitation_id' => $invitation, 'code_unique' => (string) Str::uuid(),
            'type_billet' => 'STANDARD', 'statut' => 'VALIDE', 'date_generation' => now(),
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    public function test_un_administrateur_lit_un_utilisateur(): void
    {
        Sanctum::actingAs($this->admin);

        $this->getJson("/api/v1/users/{$this->agent->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $this->agent->id)
            ->assertJsonPath('data.email', $this->agent->email)
            ->assertJsonPath('data.roles.0.code', 'AGENT')
            ->assertJsonMissingPath('data.password')
            ->assertJsonMissingPath('data.remember_token');
    }

    public function test_la_lecture_d_un_utilisateur_reste_reservee_a_l_administrateur(): void
    {
        Sanctum::actingAs($this->agent);
        $this->getJson("/api/v1/users/{$this->admin->id}")->assertForbidden();

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/v1/users/999999')->assertNotFound();
    }

    /** @return array<string, array{string, string}> */
    public static function scanSurEvenementAnnule(): array
    {
        return [
            'agent, ANNULEE' => ['agent', 'ANNULEE'],
            'agent, ANNULE' => ['agent', 'ANNULE'],
            'administrateur, ANNULEE' => ['admin', 'ANNULEE'],
            'casse différente' => ['agent', 'annulee'],
        ];
    }

    #[DataProvider('scanSurEvenementAnnule')]
    public function test_un_evenement_annule_n_accepte_aucun_scan(string $compte, string $statut): void
    {
        DB::table('evenements')->where('id', $this->evenement)->update(['statut' => $statut]);
        Sanctum::actingAs($this->{$compte});

        // Plusieurs tentatives : aucune ne doit finir par passer.
        foreach ([1, 2] as $tentative) {
            $this->postJson("/api/v1/billets/{$this->billet}/scan", ['appareil' => 'direct'])
                ->assertOk()
                ->assertJsonStructure(['resultat', 'date_heure_scan', 'billet'])
                ->assertJsonPath('resultat', 'INVALIDE')
                ->assertJsonPath('billet.statut', 'VALIDE');
        }

        $this->assertDatabaseHas('billets', ['id' => $this->billet, 'statut' => 'VALIDE', 'date_utilisation' => null]);
        $this->assertSame(2, DB::table('journaux_scans')->where('billet_id', $this->billet)->where('resultat', 'INVALIDE')->count());
        $this->assertDatabaseMissing('journaux_scans', ['resultat' => 'ACCEPTE']);
    }

    public function test_un_billet_expire_ou_deja_utilise_reste_refuse_et_inchange(): void
    {
        DB::table('evenements')->where('id', $this->evenement)->update(['statut' => 'ANNULEE']);
        Sanctum::actingAs($this->agent);

        foreach ([['VALIDE', now()->subDay()], ['UTILISE', null]] as [$statut, $expiration]) {
            DB::table('billets')->where('id', $this->billet)->update(['statut' => $statut, 'date_expiration' => $expiration]);

            $this->postJson("/api/v1/billets/{$this->billet}/scan")->assertJsonPath('resultat', 'INVALIDE');
            $this->assertDatabaseHas('billets', ['id' => $this->billet, 'statut' => $statut]);
        }
    }

    public function test_annulation_puis_retablissement_par_l_api(): void
    {
        Sanctum::actingAs($this->admin);
        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'ANNULEE'])->assertOk();
        $this->postJson("/api/v1/billets/{$this->billet}/scan")->assertJsonPath('resultat', 'INVALIDE');

        $this->patchJson("/api/v1/evenements/{$this->evenement}", ['statut' => 'BROUILLON'])->assertOk();
        $this->postJson("/api/v1/billets/{$this->billet}/scan")->assertJsonPath('resultat', 'ACCEPTE');
        $this->postJson("/api/v1/billets/{$this->billet}/scan")->assertJsonPath('resultat', 'DEJA_UTILISE');
    }

    public function test_un_compte_non_autorise_reste_refuse_sur_un_evenement_annule(): void
    {
        DB::table('evenements')->where('id', $this->evenement)->update(['statut' => 'ANNULEE']);
        Sanctum::actingAs($this->utilisateur('AGENT'));

        $this->postJson("/api/v1/billets/{$this->billet}/scan")->assertForbidden();
        $this->assertDatabaseCount('journaux_scans', 0);
    }

    private function utilisateur(string $code): User
    {
        $user = User::factory()->create();
        $user->roles()->attach(Role::query()->firstOrCreate(['code' => $code], ['nom' => $code]));

        return $user;
    }
}
