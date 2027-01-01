<?php

namespace App\Modules\Identity\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Identity\Http\Requests\StorePermissionRequest;
use App\Modules\Identity\Http\Requests\UpdatePermissionRequest;
use App\Modules\Identity\Http\Resources\PermissionResource;
use App\Modules\Identity\Models\Permission;
use App\Modules\Identity\Services\PermissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    /**
     * Lister les permissions.
     */
    public function index(Request $request, PermissionService $permissions): JsonResponse
    {
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return PermissionResource::collection($permissions->paginate($perPage))->response();
    }

    /**
     * Afficher une permission.
     */
    public function show(Permission $permission): PermissionResource
    {
        return new PermissionResource($permission->load('roles'));
    }

    /**
     * Créer une permission.
     */
    public function store(StorePermissionRequest $request, PermissionService $permissions): JsonResponse
    {
        $permission = $permissions->create($request->validated());

        return (new PermissionResource($permission))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Modifier une permission.
     */
    public function update(
        UpdatePermissionRequest $request,
        Permission $permission,
        PermissionService $permissions,
    ): PermissionResource {
        return new PermissionResource($permissions->update($permission, $request->validated()));
    }

    /**
     * Supprimer une permission.
     */
    public function destroy(Permission $permission, PermissionService $permissions): JsonResponse
    {
        $permissions->delete($permission);

        return response()->json(status: 204);
    }
}
