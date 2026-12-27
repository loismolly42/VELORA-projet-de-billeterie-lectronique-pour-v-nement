<?php

namespace App\Modules\InvitationManagement\Services;

use App\Models\User;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ModeleInvitationService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = ModeleInvitation::query()->withCount('invitations')->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('statut', 'ACTIF');
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): ModeleInvitation
    {
        return ModeleInvitation::query()->create($attributes)->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(ModeleInvitation $modele, array $attributes): ModeleInvitation
    {
        $modele->update($attributes);

        return $modele->refresh();
    }

    public function delete(ModeleInvitation $modele): void
    {
        DB::transaction(function () use ($modele): void {
            if (DB::table('invitations')->where('modele_id', $modele->id)->exists()) {
                abort(409, 'Impossible de supprimer un modèle utilisé par des invitations.');
            }

            $modele->delete();
        });
    }
}
