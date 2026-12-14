<?php

namespace App\Modules\AgentServices\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\EventManagement\Services\EventAccessService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AffectationAgentService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = AffectationAgent::query()
            ->with(['agent.user', 'evenement'])
            ->latest();

        if ($user->hasRole('ORGANISATEUR')) {
            $query->whereHas(
                'evenement',
                fn ($events) => $this->eventAccess->scopeEvents($events, $user),
            );
        } elseif ($user->hasRole('AGENT')) {
            $query->whereHas('agent', fn ($agents) => $agents->where('utilisateur_id', $user->id));
        }

        return $query->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): AffectationAgent
    {
        $agentIsAssignable = DB::table('agents')
            ->join('role_user', 'role_user.user_id', '=', 'agents.utilisateur_id')
            ->join('roles', 'roles.id', '=', 'role_user.role_id')
            ->where('agents.id', $attributes['agent_id'])
            ->where('agents.statut', 'ACTIF')
            ->where('roles.code', 'AGENT')
            ->where('roles.statut', 'ACTIF')
            ->exists();

        if (! $agentIsAssignable) {
            throw ValidationException::withMessages([
                'agent_id' => 'L’agent doit avoir un compte AGENT actif pour être affecté.',
            ]);
        }

        return AffectationAgent::query()->create([
            ...$attributes,
            'date_affectation' => $attributes['date_affectation'] ?? now(),
            'statut' => $attributes['statut'] ?? 'EN_ATTENTE',
        ])->refresh()->load(['agent.user', 'evenement']);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(AffectationAgent $affectation, array $attributes): AffectationAgent
    {
        $affectation->update($attributes);

        return $affectation->refresh()->load(['agent.user', 'evenement']);
    }

    public function delete(AffectationAgent $affectation): void
    {
        $affectation->delete();
    }
}
