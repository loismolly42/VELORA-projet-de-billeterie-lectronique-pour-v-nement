<?php

namespace App\Modules\Identity\Services;

use App\Modules\AccessManagement\Services\JournalService;
use App\Modules\Identity\Models\Role;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class RoleService
{
    public function __construct(private readonly JournalService $journal) {}

    public function paginate(int $perPage): LengthAwarePaginator
    {
        return Role::query()
            ->with('permissions')
            ->withCount('users')
            ->latest()
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Role
    {
        return DB::transaction(function () use ($attributes): Role {
            $permissionIds = $attributes['permission_ids'] ?? [];
            unset($attributes['permission_ids']);

            $role = Role::create($attributes);
            $this->synchroniserPermissions($role, $permissionIds);

            return $role->refresh()->load('permissions');
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Role $role, array $attributes): Role
    {
        return DB::transaction(function () use ($role, $attributes): Role {
            $permissionIds = $attributes['permission_ids'] ?? null;
            unset($attributes['permission_ids']);

            $role->update($attributes);

            if ($permissionIds !== null) {
                $this->synchroniserPermissions($role, $permissionIds);
            }

            return $role->fresh()->load('permissions');
        });
    }

    /** @param  list<int|string>  $permissionIds */
    private function synchroniserPermissions(Role $role, array $permissionIds): void
    {
        $avant = $role->permissions()->pluck('code')->all();
        $changements = $role->permissions()->sync($permissionIds);

        if ($changements['attached'] === [] && $changements['detached'] === []) {
            return;
        }

        $this->journal->enregistrer(
            'UTILISATEURS', 'PERMISSIONS', 'role', $role->id,
            "Rôle « {$role->nom} » : permissions modifiées",
            ['permissions' => $avant], ['permissions' => $role->permissions()->pluck('code')->all()],
        );
    }

    public function delete(Role $role): void
    {
        DB::transaction(function () use ($role): void {
            $role = Role::query()->lockForUpdate()->findOrFail($role->id);

            if ($role->est_systeme) {
                abort(403, 'Un rôle système ne peut pas être supprimé.');
            }

            if ($role->users()->exists()) {
                abort(409, 'Impossible de supprimer un rôle encore attribué à des utilisateurs.');
            }

            $role->delete();
        });
    }
}
