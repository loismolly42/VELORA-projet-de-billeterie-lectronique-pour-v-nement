<?php

namespace App\Modules\Commercial\Policies;

use App\Models\User;
use App\Modules\Commercial\Models\Pack;

class PackPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function view(User $user, Pack $pack): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Pack $pack): bool
    {
        return false;
    }

    public function delete(User $user, Pack $pack): bool
    {
        return false;
    }
}
