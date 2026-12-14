<?php

namespace App\Modules\GuestManagement\Policies;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\GuestManagement\Models\Invite;

class InvitePolicy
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

    public function view(User $user, Invite $invite): bool
    {
        return $this->eventAccess->canView($user, $invite->evenement);
    }

    public function create(User $user, Evenement $evenement): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $this->eventAccess->canView($user, $evenement);
    }

    public function update(User $user, Invite $invite): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $this->eventAccess->canView($user, $invite->evenement);
    }

    public function delete(User $user, Invite $invite): bool
    {
        return $this->update($user, $invite);
    }
}
