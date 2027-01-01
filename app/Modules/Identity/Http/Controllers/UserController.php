<?php

namespace App\Modules\Identity\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Identity\Http\Requests\StoreUserRequest;
use App\Modules\Identity\Http\Requests\UpdateUserRequest;
use App\Modules\Identity\Http\Resources\UserResource;
use App\Modules\Identity\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Lister les utilisateurs.
     */
    public function index(Request $request, UserService $users): JsonResponse
    {
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return UserResource::collection($users->paginate($perPage))->response();
    }

    /**
     * Afficher un utilisateur.
     */
    public function show(User $user): UserResource
    {
        return new UserResource($user->load('roles.permissions'));
    }

    /**
     * Créer un utilisateur.
     */
    public function store(StoreUserRequest $request, UserService $users): JsonResponse
    {
        $user = $users->create($request->validated());

        return (new UserResource($user->load('roles')))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Modifier un utilisateur.
     */
    public function update(UpdateUserRequest $request, User $user, UserService $users): UserResource
    {
        $users->update($user, $request->validated(), $request->user());

        return new UserResource($user->fresh()->load('roles'));
    }

    /**
     * Supprimer un utilisateur.
     */
    public function destroy(User $user, UserService $users): JsonResponse
    {
        $users->delete($user);

        return response()->json(status: 204);
    }
}
