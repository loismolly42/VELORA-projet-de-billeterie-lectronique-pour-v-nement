<?php

namespace App\Modules\Organization\Services;

use App\Models\User;
use App\Modules\Organization\Models\Organisation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class OrganisationService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = Organisation::query()->with('responsable')->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_responsable_id', $user->id);
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(User $user, array $attributes): Organisation
    {
        if (! $user->hasRole('ADMIN')) {
            $attributes['utilisateur_responsable_id'] = $user->id;
        }

        return Organisation::query()->create($attributes)->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Organisation $organisation, array $attributes): Organisation
    {
        $organisation->update($attributes);

        return $organisation->refresh();
    }

    public function delete(Organisation $organisation): void
    {
        DB::transaction(function () use ($organisation): void {
            if (
                DB::table('evenements')
                    ->where('organisation_id', $organisation->id)
                    ->exists()
            ) {
                abort(409, 'Impossible de supprimer une organisation qui possède des événements.');
            }

            $organisation->delete();
        });
    }
}
