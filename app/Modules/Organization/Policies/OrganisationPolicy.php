<?php

namespace App\Modules\Organization\Policies;

use App\Models\User;
use App\Modules\Organization\Models\Organisation;

class OrganisationPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function view(User $user, Organisation $organisation): bool
    {
        return $user->hasRole('ORGANISATEUR')
            && $organisation->utilisateur_responsable_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function update(User $user, Organisation $organisation): bool
    {
        return $this->view($user, $organisation);
    }

    public function delete(User $user, Organisation $organisation): bool
    {
        return $this->view($user, $organisation);
    }
}
