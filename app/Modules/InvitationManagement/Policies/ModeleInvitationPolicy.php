<?php

namespace App\Modules\InvitationManagement\Policies;

use App\Models\User;
use App\Modules\InvitationManagement\Models\ModeleInvitation;

class ModeleInvitationPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function view(User $user, ModeleInvitation $modele): bool
    {
        return $user->hasRole('ORGANISATEUR') && $modele->statut === 'ACTIF';
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, ModeleInvitation $modele): bool
    {
        return false;
    }

    public function delete(User $user, ModeleInvitation $modele): bool
    {
        return false;
    }
}
