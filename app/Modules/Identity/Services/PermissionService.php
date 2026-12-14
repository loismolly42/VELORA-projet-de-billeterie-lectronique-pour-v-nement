<?php

namespace App\Modules\Identity\Services;

use App\Modules\Identity\Models\Permission;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PermissionService
{
    public function paginate(int $perPage): LengthAwarePaginator
    {
        return Permission::query()
            ->with('roles')
            ->latest()
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Permission
    {
        return Permission::create($attributes);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Permission $permission, array $attributes): Permission
    {
        $permission->update($attributes);

        return $permission->refresh();
    }

    public function delete(Permission $permission): void
    {
        DB::transaction(function () use ($permission): void {
            $permission = Permission::query()->lockForUpdate()->findOrFail($permission->id);

            if ($permission->roles()->exists()) {
                abort(409, 'Impossible de supprimer une permission encore attribuée à des rôles.');
            }

            $permission->delete();
        });
    }
}
