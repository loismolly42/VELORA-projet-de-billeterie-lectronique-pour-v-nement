<?php

namespace App\Modules\AgentServices\Policies;

use App\Models\User;
use App\Modules\AgentServices\Models\DemandeAgent;
use App\Modules\EventManagement\Services\EventAccessService;

class DemandeAgentPolicy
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

    public function view(User $user, DemandeAgent $demande): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $demande->utilisateur_id === $user->id
            && $this->eventAccess->canView($user, $demande->evenement);
    }

    public function create(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function update(User $user, DemandeAgent $demande): bool
    {
        return $this->view($user, $demande) && $demande->statut === 'EN_ATTENTE';
    }

    public function delete(User $user, DemandeAgent $demande): bool
    {
        return $this->update($user, $demande);
    }
}
