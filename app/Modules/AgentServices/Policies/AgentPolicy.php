<?php

namespace App\Modules\AgentServices\Policies;

use App\Models\User;
use App\Modules\AgentServices\Models\Agent;

class AgentPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('AGENT');
    }

    public function view(User $user, Agent $agent): bool
    {
        return $user->hasRole('AGENT') && $agent->utilisateur_id === $user->id;
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Agent $agent): bool
    {
        return $this->view($user, $agent);
    }

    public function delete(User $user, Agent $agent): bool
    {
        return false;
    }
}
