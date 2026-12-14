<?php

namespace App\Modules\AgentServices\Policies;

use App\Models\User;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\EventManagement\Services\EventAccessService;

class AffectationAgentPolicy
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR') || $user->hasRole('AGENT');
    }

    public function view(User $user, AffectationAgent $affectation): bool
    {
        if ($user->hasRole('ORGANISATEUR')) {
            return $this->eventAccess->canView($user, $affectation->evenement);
        }

        return $user->hasRole('AGENT')
            && $affectation->agent->utilisateur_id === $user->id;
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, AffectationAgent $affectation): bool
    {
        return false;
    }

    public function delete(User $user, AffectationAgent $affectation): bool
    {
        return false;
    }
}
