<?php

namespace App\Modules\Ticketing\Policies;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\Ticketing\Models\Billet;

class BilletPolicy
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

    public function view(User $user, Billet $billet): bool
    {
        return $this->eventAccess->canView($user, $billet->invitation->evenement);
    }

    public function create(User $user, Invitation $invitation): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $this->eventAccess->canView($user, $invitation->evenement);
    }

    public function update(User $user, Billet $billet): bool
    {
        return false;
    }

    public function delete(User $user, Billet $billet): bool
    {
        return false;
    }

    public function scan(User $user, Billet $billet): bool
    {
        return $user->hasRole('AGENT')
            && $this->eventAccess->canView($user, $billet->invitation->evenement);
    }
}
