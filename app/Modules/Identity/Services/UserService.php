<?php

namespace App\Modules\Identity\Services;

use App\Models\User;
use App\Modules\Identity\Models\Role;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class UserService
{
    public function paginate(int $perPage): LengthAwarePaginator
    {
        return User::query()
            ->with('roles')
            ->latest()
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): User
    {
        return DB::transaction(function () use ($attributes): User {
            $roleIds = $attributes['role_ids'] ?? [];
            unset($attributes['role_ids']);

            $user = User::create($attributes);

            if ($roleIds !== []) {
                $user->roles()->sync($roleIds);
            }

            return $user->refresh();
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(User $user, array $attributes): User
    {
        return DB::transaction(function () use ($user, $attributes): User {
            $roleIds = $attributes['role_ids'] ?? null;
            unset($attributes['role_ids']);

            $user->update($attributes);

            if ($roleIds !== null) {
                $user->roles()->sync($roleIds);
            }

            if (($attributes['statut'] ?? null) !== null && $attributes['statut'] !== 'ACTIF') {
                $user->tokens()->delete();
            }

            return $user->refresh();
        });
    }

    public function delete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $user = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($user->hasRole('ADMIN')) {
                $adminRole = Role::query()
                    ->where('code', 'ADMIN')
                    ->lockForUpdate()
                    ->first();

                if (
                    $adminRole !== null
                    && $adminRole->statut === 'ACTIF'
                    && DB::table('role_user')
                        ->join('users', 'users.id', '=', 'role_user.user_id')
                        ->where('role_user.role_id', $adminRole->id)
                        ->where('users.statut', 'ACTIF')
                        ->count() <= 1
                ) {
                    abort(409, 'Le dernier administrateur actif ne peut pas être supprimé.');
                }
            }

            $dependents = [
                ['organisations', 'utilisateur_responsable_id'],
                ['commandes', 'utilisateur_id'],
                ['demandes_agents', 'utilisateur_id'],
                ['paiements', 'utilisateur_id'],
            ];

            foreach ($dependents as [$table, $column]) {
                if (DB::table($table)->where($column, $user->id)->exists()) {
                    abort(409, 'Impossible de supprimer un utilisateur ayant des données associées.');
                }
            }

            $user->delete();
        });
    }
}
