<?php

namespace App\Modules\InvitationManagement\Services;

use App\Models\User;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class ModeleInvitationService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = ModeleInvitation::query()->withCount('invitations')->with(['versionPubliee', 'packs'])->latest();

        if ($user->hasRole('ADMIN')) {
            $query->with('derniereVersion');
        } else {
            $query->where('statut', 'ACTIF');
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): ModeleInvitation
    {
        if (($attributes['configuration']['composant'] ?? null) === ModeleInvitation::IMPORTE) {
            $this->refuserImportManuel();
        }

        return DB::transaction(function () use ($attributes): ModeleInvitation {
            $modele = ModeleInvitation::query()->create(Arr::except($attributes, 'pack_ids'))->refresh();
            $modele->packs()->sync($attributes['pack_ids'] ?? []);

            return $modele->load('packs');
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(ModeleInvitation $modele, array $attributes): ModeleInvitation
    {
        if ($modele->estImporte()) {
            // Publication : il faut une version choisie (route « publier »).
            if (($attributes['statut'] ?? null) === 'ACTIF' && ! $modele->version_publiee_id) {
                throw ValidationException::withMessages(['statut' => ['Publiez d’abord une version de ce modèle.']]);
            }

            // Seule la catégorie reste modifiable : le reste vient de la version publiée.
            if (array_key_exists('configuration', $attributes)) {
                $attributes['configuration'] = [
                    ...$modele->configuration,
                    'reglages' => (object) [],
                    'categorie' => $attributes['configuration']['categorie'] ?? $modele->configuration['categorie'],
                ];
            }
        } elseif (($attributes['configuration']['composant'] ?? null) === ModeleInvitation::IMPORTE) {
            $this->refuserImportManuel();
        }

        return DB::transaction(function () use ($modele, $attributes): ModeleInvitation {
            $modele->update(Arr::except($attributes, 'pack_ids'));

            if (array_key_exists('pack_ids', $attributes)) {
                $modele->packs()->sync($attributes['pack_ids']);
            }

            return $modele->refresh()->load('packs');
        });
    }

    public function delete(ModeleInvitation $modele): void
    {
        $dossiers = [];

        DB::transaction(function () use ($modele, &$dossiers): void {
            if (DB::table('invitations')->where('modele_id', $modele->id)->exists()) {
                abort(409, 'Impossible de supprimer un modèle utilisé par des invitations.');
            }

            if ($modele->estImporte()) {
                $dossiers = $modele->versions()->get()->map->dossier()->all();
                $modele->forceFill(['version_publiee_id' => null])->save();
                $modele->versions()->delete();
            }

            $modele->delete();
        });

        foreach ($dossiers as $dossier) {
            Storage::disk(config('modeles.disque'))->deleteDirectory($dossier);
        }
    }

    private function refuserImportManuel(): never
    {
        throw ValidationException::withMessages(['configuration' => ['Un modèle importé se crée en envoyant son archive ZIP.']]);
    }
}
