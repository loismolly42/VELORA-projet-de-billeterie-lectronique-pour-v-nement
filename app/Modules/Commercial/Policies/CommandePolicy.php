<?php

namespace App\Modules\Commercial\Policies;

use App\Models\User;
use App\Modules\Commercial\Models\Commande;

class CommandePolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function view(User $user, Commande $commande): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $commande->utilisateur_id === $user->id
            && $commande->evenement()
                ->whereHas(
                    'organisation',
                    fn ($query) => $query->where('utilisateur_responsable_id', $user->id),
                )
                ->exists();
    }

    public function create(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function update(User $user, Commande $commande): bool
    {
        return false;
    }

    public function delete(User $user, Commande $commande): bool
    {
        return false;
    }
}
