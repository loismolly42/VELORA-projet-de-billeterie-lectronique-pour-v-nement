<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use App\Modules\InvitationManagement\Models\ModeleVersion;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;
use Tests\Support\AccordeDesDroits;
use Tests\TestCase;
use ZipArchive;

class ModeleImportApiTest extends TestCase
{
    use AccordeDesDroits;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->createSchema();
        $this->preparerTablesDroits();
    }

    public function test_admin_imports_previews_and_publishes_a_template(): void
    {
        Sanctum::actingAs($this->userWithRole('ADMIN'));

        $modele = $this->import()->assertCreated()
            ->assertJsonPath('data.statut', 'BROUILLON')
            ->assertJsonPath('data.configuration.composant', 'importe')
            ->assertJsonPath('data.derniere_version.numero', 1)
            ->assertJsonPath('data.version_publiee', null)
            ->json('data');

        // Non publié : impossible de l'activer directement.
        $this->putJson("/api/v1/modeles-invitations/{$modele['id']}", ['statut' => 'ACTIF'])->assertUnprocessable();

        $version = $modele['derniere_version'];
        $this->postJson("/api/v1/modeles-invitations/{$modele['id']}/versions/{$version['id']}/publier")
            ->assertOk()
            ->assertJsonPath('data.statut', 'ACTIF')
            ->assertJsonPath('data.version_publiee.numero', 1);

        $fichier = $this->get("/api/v1/public/modeles/{$version['cle']}/index.html")->assertOk();
        $this->assertStringContainsString('sandbox allow-scripts', $fichier->headers->get('Content-Security-Policy'));
        $this->assertStringContainsString("connect-src 'none'", $fichier->headers->get('Content-Security-Policy'));
        $this->assertSame('nosniff', $fichier->headers->get('X-Content-Type-Options'));

        $this->get("/api/v1/public/modeles/{$version['cle']}/absent.js")->assertNotFound();
        $this->get('/api/v1/public/modeles/'.str_repeat('a', 40).'/index.html')->assertNotFound();
    }

    public function test_only_the_admin_can_import_or_list_versions(): void
    {
        Sanctum::actingAs($this->userWithRole('ADMIN'));
        $id = $this->import()->json('data.id');

        Sanctum::actingAs($this->userWithRole('ORGANISATEUR'));
        $this->import()->assertForbidden();
        $this->getJson("/api/v1/modeles-invitations/$id/versions")->assertForbidden();
        $this->upload("/api/v1/modeles-invitations/$id/versions", $this->archive())->assertForbidden();
        // Un brouillon reste invisible pour l'organisateur.
        $this->getJson("/api/v1/modeles-invitations/$id")->assertForbidden();
    }

    public function test_invalid_archives_are_rejected_without_writing_anything(): void
    {
        Sanctum::actingAs($this->userWithRole('ADMIN'));
        $valid = $this->files();

        $cases = [
            'sans manifest' => ['index.html' => '<p>x</p>'],
            'PHP' => [...$valid, 'shell.php' => '<?php echo 1;'],
            'chemin sortant' => [...$valid, '../evil.js' => 'x'],
            'fichier caché' => [...$valid, '.htaccess' => 'x'],
            'image externe' => [...$valid, 'index.html' => '<img src="https://exemple.com/a.png">'],
            'police externe' => [...$valid, 'style.css' => "@import 'https://fonts.googleapis.com/css';"],
            'url externe' => [...$valid, 'style.css' => 'body{background:url(//exemple.com/a.png)}'],
            'manifest illisible' => [...$valid, 'manifest.json' => '{'],
            'version inconnue' => [...$valid, 'manifest.json' => json_encode(['velora' => 2, 'nom' => 'X'])],
            'entrée absente' => [...$valid, 'manifest.json' => json_encode(['velora' => 1, 'nom' => 'X', 'entree' => 'a.html'])],
        ];

        foreach ($cases as $cas => $fichiers) {
            $this->upload('/api/v1/modeles-invitations/import', $this->archive($fichiers))
                ->assertUnprocessable()
                ->assertJsonValidationErrors('archive', 'errors');
            $this->assertSame([], Storage::disk('local')->allFiles(), $cas);
        }

        $this->assertDatabaseCount('modeles_invitations', 0);

        $this->upload('/api/v1/modeles-invitations/import', UploadedFile::fake()->createWithContent('faux.zip', 'pas un zip'))
            ->assertUnprocessable();
    }

    public function test_a_single_root_folder_is_accepted(): void
    {
        Sanctum::actingAs($this->userWithRole('ADMIN'));

        $fichiers = [];
        foreach ($this->files() as $nom => $contenu) {
            $fichiers["Mon billet/$nom"] = $contenu;
        }

        $cle = $this->upload('/api/v1/modeles-invitations/import', $this->archive($fichiers))
            ->assertCreated()
            ->json('data.derniere_version.cle');

        Storage::disk('local')->assertExists("modeles/$cle/index.html");
    }

    public function test_generated_invitations_keep_their_version(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');
        Sanctum::actingAs($admin);

        $modele = $this->import()->json('data');
        $v1 = $modele['derniere_version'];
        $base = "/api/v1/modeles-invitations/{$modele['id']}";
        $this->postJson("$base/versions/{$v1['id']}/publier")->assertOk();

        Sanctum::actingAs($organizer);
        $ancienne = $this->invite($organizer, $modele['id'])->assertJsonPath('data.modele_version.numero', 1)->json('data');

        Sanctum::actingAs($admin);
        // La même archive n'est pas acceptée deux fois.
        $this->upload("$base/versions", $this->archive())->assertUnprocessable();
        $v2 = $this->upload("$base/versions", $this->archive([...$this->files(), 'script.js' => '// v2']))
            ->assertCreated()->assertJsonPath('data.numero', 2)->json('data');

        // Importer ne publie pas.
        $this->getJson($base)->assertJsonPath('data.version_publiee.numero', 1);
        $this->postJson("$base/versions/{$v2['id']}/publier")->assertOk()->assertJsonPath('data.configuration.version', 2);
        $this->getJson("$base/versions")->assertOk()->assertJsonCount(2, 'data');

        Sanctum::actingAs($organizer);
        $this->invite($organizer, $modele['id'])->assertJsonPath('data.modele_version.numero', 2);

        // Modifier autre chose ne change pas la version figée.
        $this->patchJson("/api/v1/invitations/{$ancienne['id']}", ['canal_envoi' => 'EMAIL'])->assertOk();

        DB::table('billets')->insert(['invitation_id' => $ancienne['id'], 'code_unique' => 'CODE-1', 'type_billet' => 'VIP', 'statut' => 'VALIDE']);
        $jeton = DB::table('invitations')->where('id', $ancienne['id'])->value('jeton_acces');

        $this->getJson("/api/v1/public/invitations/$jeton")
            ->assertOk()
            ->assertJsonPath('data.modele_importe.numero', 1)
            ->assertJsonPath('data.modele_importe.cle', $v1['cle'])
            ->assertJsonPath('data.configuration.version', 1);

        $this->get("/api/v1/public/modeles/{$v1['cle']}/script.js")->assertOk();
    }

    public function test_deleting_removes_files_only_when_unused(): void
    {
        $admin = $this->userWithRole('ADMIN');
        $organizer = $this->userWithRole('ORGANISATEUR');
        Sanctum::actingAs($admin);

        $utilise = $this->import()->json('data');
        $this->postJson("/api/v1/modeles-invitations/{$utilise['id']}/versions/{$utilise['derniere_version']['id']}/publier");
        $libre = $this->upload('/api/v1/modeles-invitations/import', $this->archive([...$this->files(), 'script.js' => '// autre']))->json('data');

        // Une version d'un autre modèle ne peut pas être publiée ici.
        $this->postJson("/api/v1/modeles-invitations/{$utilise['id']}/versions/{$libre['derniere_version']['id']}/publier")->assertNotFound();

        Sanctum::actingAs($organizer);
        $this->invite($organizer, $utilise['id'])->assertCreated();

        Sanctum::actingAs($admin);
        $this->deleteJson("/api/v1/modeles-invitations/{$utilise['id']}")->assertConflict();
        $this->deleteJson("/api/v1/modeles-invitations/{$libre['id']}")->assertNoContent();

        Storage::disk('local')->assertMissing("modeles/{$libre['derniere_version']['cle']}/index.html");
        Storage::disk('local')->assertExists("modeles/{$utilise['derniere_version']['cle']}/index.html");
        $this->assertSame(1, ModeleVersion::query()->count());
    }

    public function test_built_in_templates_are_unchanged(): void
    {
        Sanctum::actingAs($this->userWithRole('ADMIN'));

        $id = $this->postJson('/api/v1/modeles-invitations', ['nom' => 'Enveloppe', 'configuration' => ['composant' => 'enveloppe']])
            ->assertCreated()->json('data.id');
        $this->putJson("/api/v1/modeles-invitations/$id", ['statut' => 'ACTIF'])->assertOk();
        $this->upload("/api/v1/modeles-invitations/$id/versions", $this->archive())->assertConflict();
        $this->postJson('/api/v1/modeles-invitations', ['nom' => 'Faux', 'configuration' => ['composant' => 'importe']])->assertUnprocessable();
        $this->putJson("/api/v1/modeles-invitations/$id", ['configuration' => ['composant' => 'importe']])->assertUnprocessable();
    }

    /** @return array<string, string> */
    private function files(): array
    {
        return [
            'manifest.json' => json_encode(['velora' => 1, 'nom' => 'Coffret', 'categorie' => 'MARIAGE', 'fonctions' => ['rsvp']]),
            'index.html' => '<link rel="stylesheet" href="style.css"><svg xmlns="http://www.w3.org/2000/svg"></svg><script src="script.js"></script>',
            'style.css' => 'body{margin:0}',
            'script.js' => '// https://exemple.com (commentaire)',
        ];
    }

    /** @param  array<string, string>|null  $files */
    private function archive(?array $files = null): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'zip');
        $zip = new ZipArchive;
        $zip->open($path, ZipArchive::OVERWRITE);
        foreach ($files ?? $this->files() as $name => $content) {
            $zip->addFromString($name, $content);
        }
        $zip->close();

        return new UploadedFile($path, 'modele.zip', 'application/zip', null, true);
    }

    private function upload(string $url, UploadedFile $archive): TestResponse
    {
        return $this->post($url, ['archive' => $archive], ['Accept' => 'application/json']);
    }

    private function import(): TestResponse
    {
        return $this->upload('/api/v1/modeles-invitations/import', $this->archive());
    }

    private function invite(User $owner, int $modele): TestResponse
    {
        $organisation = Organisation::query()->firstOrCreate(
            ['utilisateur_responsable_id' => $owner->id],
            ['nom' => 'Org'],
        );
        $event = DB::table('evenements')->insertGetId([
            'nom' => 'Mariage', 'type_evenement' => 'MARIAGE', 'date_debut' => '2027-03-20 15:00:00',
            'lieu' => 'Douala', 'statut' => 'PUBLIE', 'organisation_id' => $organisation->id,
        ]);

        $this->accorderDroits($event);

        return $this->postJson('/api/v1/invitations', ['evenement_id' => $event, 'modele_id' => $modele, 'type_invitation' => 'VIP']);
    }

    private function userWithRole(string $code): User
    {
        $user = User::factory()->create();
        $user->roles()->attach(Role::query()->firstOrCreate(['code' => $code], ['nom' => $code]));

        return $user;
    }

    private function createSchema(): void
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
            $table->dateTime('date_fin')->nullable();
            $table->string('lieu');
            $table->string('adresse')->nullable();
            $table->string('statut')->default('BROUILLON');
            $table->foreignId('organisation_id');
            $table->timestamps();
        });
        Schema::create('modeles_invitations', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->text('description')->nullable();
            $table->string('fichier_fond')->nullable();
            $table->json('configuration')->nullable();
            $table->string('statut')->default('ACTIF');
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
            $table->timestamps();
        });
        Schema::create('invites', function (Blueprint $table): void {
            $table->id();
            $table->string('nom');
            $table->string('prenom')->nullable();
        });
        Schema::create('billets', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invitation_id');
            $table->foreignId('invite_id')->nullable();
            $table->string('code_unique');
            $table->string('type_billet');
            $table->string('statut');
        });

        // Les vraies migrations de l'import, appliquées sur ce schéma.
        foreach (['000000_create_modeles_versions_table', '000001_add_version_publiee_to_modeles_invitations_table', '000002_add_modele_version_to_invitations_table'] as $migration) {
            (require database_path("migrations/2026_12_28_$migration.php"))->up();
        }
    }
}
