<?php

namespace App\Modules\EventManagement\Services;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class EventAccessService
{
    public function canView(User $user, Evenement $evenement): bool
    {
        if ($user->hasRole('ADMIN')) {
            return true;
        }

        if ($user->hasRole('ORGANISATEUR')) {
            return $evenement->organisation()
                ->where('utilisateur_responsable_id', $user->id)
                ->exists();
        }

        return $user->hasRole('AGENT') && DB::table('affectations_agents')
            ->join('agents', 'agents.id', '=', 'affectations_agents.agent_id')
            ->where('affectations_agents.evenement_id', $evenement->id)
            ->where('agents.utilisateur_id', $user->id)
            ->where('agents.statut', 'ACTIF')
            ->where('affectations_agents.statut', 'ACTIF')
            ->exists();
    }

    /**
     * @param  Builder<Evenement>  $query
     * @return Builder<Evenement>
     */
    public function scopeEvents(Builder $query, User $user): Builder
    {
        if ($user->hasRole('ADMIN')) {
            return $query;
        }

        if ($user->hasRole('ORGANISATEUR')) {
            return $query->whereHas(
                'organisation',
                fn (Builder $organizations) => $organizations
                    ->where('utilisateur_responsable_id', $user->id),
            );
        }

        if (! $user->hasRole('AGENT')) {
            return $query->whereRaw('1 = 0');
        }

        return $query->whereExists(function ($assignments) use ($user): void {
            $assignments->selectRaw('1')
                ->from('affectations_agents')
                ->join('agents', 'agents.id', '=', 'affectations_agents.agent_id')
                ->whereColumn('affectations_agents.evenement_id', 'evenements.id')
                ->where('agents.utilisateur_id', $user->id)
                ->where('agents.statut', 'ACTIF')
                ->where('affectations_agents.statut', 'ACTIF');
        });
    }

    /**
     * @param  Builder<Model>  $query
     * @return Builder<Model>
     */
    public function scopeRelatedEvents(Builder $query, User $user, string $relation = 'evenement'): Builder
    {
        if ($user->hasRole('ADMIN')) {
            return $query;
        }

        return $query->whereHas(
            $relation,
            fn (Builder $events) => $this->scopeEvents($events, $user),
        );
    }
}
