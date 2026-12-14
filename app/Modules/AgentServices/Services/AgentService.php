<?php

namespace App\Modules\AgentServices\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\Agent;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AgentService
{
    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = Agent::query()->with('user')->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_id', $user->id);
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Agent
    {
        $this->ensureAgentUser($attributes['utilisateur_id'] ?? null);

        return Agent::query()->create([
            ...$attributes,
            'statut' => 'ACTIF',
        ])->refresh()->load('user');
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Agent $agent, array $attributes): Agent
    {
        if (array_key_exists('utilisateur_id', $attributes)) {
            $this->ensureAgentUser($attributes['utilisateur_id']);
        }

        $agent->update($attributes);

        return $agent->refresh()->load('user');
    }

    public function delete(Agent $agent): void
    {
        if ($agent->affectations()->exists()) {
            abort(409, 'Un profil agent avec des affectations ne peut pas être supprimé.');
        }

        $agent->delete();
    }

    private function ensureAgentUser(?int $userId): void
    {
        if ($userId === null) {
            return;
        }

        $isAgent = DB::table('role_user')
            ->join('roles', 'roles.id', '=', 'role_user.role_id')
            ->where('role_user.user_id', $userId)
            ->where('roles.code', 'AGENT')
            ->where('roles.statut', 'ACTIF')
            ->exists();

        if (! $isAgent) {
            throw ValidationException::withMessages([
                'utilisateur_id' => 'Le compte sélectionné doit posséder le rôle AGENT actif.',
            ]);
        }
    }
}
