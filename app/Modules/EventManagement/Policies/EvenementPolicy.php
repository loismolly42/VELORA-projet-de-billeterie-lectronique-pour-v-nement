<?php

namespace App\Modules\EventManagement\Policies;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EventAccessService;

class EvenementPolicy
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

    public function view(User $user, Evenement $evenement): bool
    {
        return $this->eventAccess->canView($user, $evenement);
    }

    public function create(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function update(User $user, Evenement $evenement): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $this->eventAccess->canView($user, $evenement);
    }

    public function delete(User $user, Evenement $evenement): bool
    {
        return $this->update($user, $evenement);
    }
}
