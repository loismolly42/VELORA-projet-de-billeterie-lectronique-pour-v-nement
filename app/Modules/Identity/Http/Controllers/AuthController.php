<?php

namespace App\Modules\Identity\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Identity\Http\Requests\LoginRequest;
use App\Modules\Identity\Http\Requests\RegisterRequest;
use App\Modules\Identity\Http\Resources\UserResource;
use App\Modules\Identity\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    /**
     * Inscription d'un nouvel utilisateur.
     */
    public function register(RegisterRequest $request, AuthService $auth): JsonResponse
    {
        $result = $auth->register($request->validated());

        return response()->json([
            'message' => 'Compte créé avec succès.',
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ], 201);
    }

    /**
     * Connexion avec email ou téléphone.
     */
    public function login(LoginRequest $request, AuthService $auth): JsonResponse
    {
        $result = $auth->login($request->validated());

        return response()->json([
            'message' => 'Connexion réussie.',
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ]);
    }

    /**
     * Déconnexion et révocation du jeton courant.
     */
    public function logout(Request $request, AuthService $auth): JsonResponse
    {
        $auth->logout($request->user());

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }
}
