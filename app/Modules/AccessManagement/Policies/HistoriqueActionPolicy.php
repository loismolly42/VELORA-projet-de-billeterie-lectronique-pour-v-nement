<?php

namespace App\Modules\AccessManagement\Policies;

use App\Models\User;
use App\Modules\AccessManagement\Models\HistoriqueAction;

class HistoriqueActionPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR') || $user->hasRole('AGENT');
    }

    public function view(User $user, HistoriqueAction $historiqueAction): bool
    {
        return $historiqueAction->user_id === $user->id;
    }
}
