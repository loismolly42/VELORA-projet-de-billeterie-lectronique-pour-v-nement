<?php

namespace App\Modules\InvitationManagement\Services;

use App\Modules\InvitationManagement\Models\ModeleInvitation;
use App\Modules\InvitationManagement\Models\ModeleVersion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class ModeleVersionService
{
    public function __construct(private readonly ArchiveModeleService $archives) {}

    /** Nouveau modèle, en brouillon, avec sa version 1. */
    public function importer(string $chemin): ModeleInvitation
    {
        return $this->avecArchive($chemin, function (array $archive): ModeleInvitation {
            $manifest = $archive['manifest'];
            $modele = ModeleInvitation::query()->create([
                'nom' => $manifest['nom'],
                'description' => $manifest['description'],
                'statut' => 'BROUILLON',
                'configuration' => [
                    'composant' => ModeleInvitation::IMPORTE,
                    'version' => 1,
                    'categorie' => $manifest['categorie'],
                    'reglages' => (object) [],
                    'fonctions' => $manifest['fonctions'],
                ],
            ]);
            $modele->versions()->create([...$archive, 'numero' => 1]);

            return $modele->refresh();
        });
    }

    /** Nouvelle version : la version publiée reste en place jusqu'à publication. */
    public function ajouter(ModeleInvitation $modele, string $chemin): ModeleVersion
    {
        abort_unless($modele->estImporte(), 409, 'Ce modèle est intégré à l’application : il ne reçoit pas d’archive.');

        return $this->avecArchive($chemin, function (array $archive) use ($modele): ModeleVersion {
            // Verrou : deux imports simultanés ne prennent pas le même numéro.
            ModeleInvitation::query()->whereKey($modele->id)->lockForUpdate()->first();

            if ($modele->versions()->where('empreinte', $archive['empreinte'])->exists()) {
                throw ValidationException::withMessages(['archive' => ['Cette archive est déjà importée pour ce modèle.']]);
            }

            return $modele->versions()->create([
                ...$archive,
                'numero' => (int) $modele->versions()->max('numero') + 1,
            ]);
        });
    }

    public function publier(ModeleInvitation $modele, ModeleVersion $version): ModeleInvitation
    {
        return DB::transaction(function () use ($modele, $version): ModeleInvitation {
            $version->update(['publiee_le' => $version->publiee_le ?? now()]);

            $modele->forceFill([
                'version_publiee_id' => $version->id,
                'statut' => 'ACTIF',
                'configuration' => [
                    ...$modele->configuration,
                    'version' => $version->numero,
                    'reglages' => (object) [],
                    'fonctions' => $version->manifest['fonctions'],
                ],
            ])->save();

            return $modele->refresh();
        });
    }

    /**
     * Extrait l'archive, puis retire les fichiers si l'enregistrement échoue.
     *
     * @template T
     *
     * @param  callable(array<string, mixed>): T  $enregistrer
     * @return T
     */
    private function avecArchive(string $chemin, callable $enregistrer): mixed
    {
        $archive = $this->archives->extraire($chemin);

        try {
            return DB::transaction(fn () => $enregistrer($archive));
        } catch (Throwable $erreur) {
            Storage::disk(config('modeles.disque'))->deleteDirectory(config('modeles.dossier').'/'.$archive['cle']);
            throw $erreur;
        }
    }
}
