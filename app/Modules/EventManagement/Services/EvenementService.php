<?php

namespace App\Modules\EventManagement\Services;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class EvenementService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeEvents(Evenement::query()->with('organisation')->latest(), $user)
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Evenement
    {
        return Evenement::query()->create($attributes)->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Evenement $evenement, array $attributes): Evenement
    {
        $evenement->update($attributes);

        return $evenement->refresh();
    }

    public function delete(Evenement $evenement): void
    {
        DB::transaction(function () use ($evenement): void {
            $dependents = [
                ['commandes', 'evenement_id'],
                ['invites', 'evenement_id'],
                ['invitations', 'evenement_id'],
                ['affectations_agents', 'evenement_id'],
                ['demandes_agents', 'evenement_id'],
                ['journaux_scans', 'evenement_id'],
            ];

            foreach ($dependents as [$table, $column]) {
                if (DB::table($table)->where($column, $evenement->id)->exists()) {
                    abort(409, 'Impossible de supprimer un événement qui possède des données associées.');
                }
            }

            $evenement->delete();
        });
    }
}
