<?php

namespace App\Modules\Identity\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Identity\Http\Requests\StoreRoleRequest;
use App\Modules\Identity\Http\Requests\UpdateRoleRequest;
use App\Modules\Identity\Http\Resources\RoleResource;
use App\Modules\Identity\Models\Role;
use App\Modules\Identity\Services\RoleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    /**
     * Lister les rôles.
     */
    public function index(Request $request, RoleService $roles): JsonResponse
    {
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return RoleResource::collection($roles->paginate($perPage))->response();
    }

    /**
     * Afficher un rôle.
     */
    public function show(Role $role): JsonResponse
    {
        return new RoleResource($role->load('permissions')->loadCount('users'));
    }

    /**
     * Créer un rôle.
     */
    public function store(StoreRoleRequest $request, RoleService $roles): JsonResponse
    {
        $role = $roles->create($request->validated());

        return (new RoleResource($role))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Modifier un rôle.
     */
    public function update(UpdateRoleRequest $request, Role $role, RoleService $roles): RoleResource
    {
        return new RoleResource($roles->update($role, $request->validated()));
    }

    /**
     * Supprimer un rôle.
     */
    public function destroy(Role $role, RoleService $roles): JsonResponse
    {
        $roles->delete($role);

        return response()->json(status: 204);
    }
}
