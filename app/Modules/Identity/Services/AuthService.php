<?php

namespace App\Modules\Identity\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthService
{
    /**
     * @param  array{nom: string, prenom?: ?string, email: string, telephone?: ?string, password: string}  $attributes
     * @return array{user: User, token: string}
     */
    public function register(array $attributes): array
    {
        $user = User::create($attributes)->refresh();

        return [
            'user' => $user,
            'token' => $user->createToken('velora-api')->plainTextToken,
        ];
    }

    /**
     * @param  array{identifiant: string, password: string}  $credentials
     * @return array{user: User, token: string}
     */
    public function login(array $credentials): array
    {
        $user = User::query()
            ->where('email', $credentials['identifiant'])
            ->orWhere('telephone', $credentials['identifiant'])
            ->first();

        if (
            ! $user
            || $user->statut !== 'ACTIF'
            || ! Hash::check($credentials['password'], $user->password)
        ) {
            throw ValidationException::withMessages([
                'identifiant' => ['Identifiants incorrects.'],
            ]);
        }

        return [
            'user' => $user,
            'token' => $user->createToken('velora-api')->plainTextToken,
        ];
    }

    public function logout(User $user): void
    {
        $token = $user->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }
    }
}
