<?php

namespace App\Modules\Payments\Policies;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\Payments\Models\Paiement;

class PaiementPolicy
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function view(User $user, Paiement $paiement): bool
    {
        if (! $user->hasRole('ORGANISATEUR') || $paiement->utilisateur_id !== $user->id) {
            return false;
        }

        return ($paiement->commande !== null
                && $this->eventAccess->canView($user, $paiement->commande->evenement))
            || ($paiement->demandeAgent !== null
                && $this->eventAccess->canView($user, $paiement->demandeAgent->evenement));
    }
}
