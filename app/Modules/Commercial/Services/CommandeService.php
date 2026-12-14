<?php

namespace App\Modules\Commercial\Services;

use App\Models\User;
use App\Modules\Commercial\Models\Commande;
use App\Modules\Commercial\Models\Pack;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CommandeService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = Commande::query()
            ->with(['evenement', 'pack'])
            ->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_id', $user->id)
                ->whereHas(
                    'evenement',
                    fn ($query) => $query->whereHas(
                        'organisation',
                        fn ($query) => $query->where('utilisateur_responsable_id', $user->id),
                    ),
                );
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(User $user, array $attributes): Commande
    {
        if ($user->hasRole('ADMIN')) {
            return Commande::query()->create($attributes)->refresh();
        }

        $pack = Pack::query()
            ->where('statut', 'ACTIF')
            ->findOrFail($attributes['pack_id']);

        return Commande::query()->create([
            'reference' => (string) Str::ulid(),
            'utilisateur_id' => $user->id,
            'evenement_id' => $attributes['evenement_id'],
            'pack_id' => $pack->id,
            'type_commande' => 'ACHAT_PACK',
            'quota_invitations' => $pack->quota_invitations,
            'nb_agents_autorises' => $pack->nb_agents_autorises,
            'montant' => $pack->prix,
            'devise' => $pack->devise,
            'statut' => 'EN_ATTENTE',
            'date_commande' => now(),
        ])->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Commande $commande, array $attributes): Commande
    {
        $commande->update($attributes);

        return $commande->refresh();
    }

    public function delete(Commande $commande): void
    {
        DB::transaction(function () use ($commande): void {
            if (DB::table('paiements')->where('commande_id', $commande->id)->exists()) {
                abort(409, 'Impossible de supprimer une commande associée à un paiement.');
            }

            $commande->delete();
        });
    }
}
