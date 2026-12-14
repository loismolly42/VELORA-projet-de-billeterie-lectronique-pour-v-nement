<?php

namespace App\Modules\AgentServices\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\DemandeAgent;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class DemandeAgentService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = DemandeAgent::query()->with(['evenement', 'user'])->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_id', $user->id);
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes, User $creator): DemandeAgent
    {
        $attributes['utilisateur_id'] ??= $creator->id;

        return DemandeAgent::query()->create([
            ...$attributes,
            'montant' => null,
            'devise' => 'XAF',
            'statut' => 'EN_ATTENTE',
        ])->refresh()->load(['evenement', 'user']);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(DemandeAgent $demande, array $attributes): DemandeAgent
    {
        $demande->update($attributes);

        return $demande->refresh()->load(['evenement', 'user']);
    }

    public function delete(DemandeAgent $demande): void
    {
        if (DB::table('paiements')->where('demande_agent_id', $demande->id)->exists()) {
            abort(409, 'Une demande associée à un paiement ne peut pas être supprimée.');
        }

        $demande->delete();
    }
}
