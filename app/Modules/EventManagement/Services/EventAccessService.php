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

        return $this->hasDirectAssignment($user, $evenement->id)
            || ($user->hasRole('AGENT')
                && $this->hasLegacyAssignment($user, $evenement->id));
    }

    private function hasDirectAssignment(User $user, int $eventId): bool
    {
        return DB::table('affectations_agents')
            ->where('utilisateur_id', $user->id)
            ->where('evenement_id', $eventId)
            ->where('statut', 'ACTIF')
            ->whereNull('date_revocation')
            ->where(function ($query) {
                $query->whereNull('date_fin')
                    ->orWhere('date_fin', '>=', now());
            })
            ->exists();
    }

    private function hasLegacyAssignment(User $user, int $eventId): bool
    {
        return DB::table('affectations_agents')
            ->join('agents', 'agents.id', '=', 'affectations_agents.agent_id')
            ->where('affectations_agents.evenement_id', $eventId)
            ->where('agents.utilisateur_id', $user->id)
            ->where('agents.statut', 'ACTIF')
            ->where('affectations_agents.statut', 'ACTIF')
            ->whereNull('affectations_agents.date_revocation')
            ->where(function ($query) {
                $query->whereNull('affectations_agents.date_fin')
                    ->orWhere('affectations_agents.date_fin', '>=', now());
            })
            ->exists();
    }

    /**
     * @param Builder<Evenement> $query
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

        return $query->where(function ($events) use ($user) {
            $events->whereExists(function ($assignments) use ($user) {
                $assignments->selectRaw('1')
                    ->from('affectations_agents')
                    ->whereColumn(
                        'affectations_agents.evenement_id',
                        'evenements.id'
                    )
                    ->where('affectations_agents.utilisateur_id', $user->id)
                    ->where('affectations_agents.statut', 'ACTIF')
                    ->whereNull('affectations_agents.date_revocation')
                    ->where(function ($dates) {
                        $dates->whereNull('affectations_agents.date_fin')
                            ->orWhere('affectations_agents.date_fin', '>=', now());
                    });
            });

            if ($user->hasRole('AGENT')) {
                $events->orWhereExists(function ($assignments) use ($user) {
                    $assignments->selectRaw('1')
                        ->from('affectations_agents')
                        ->join(
                            'agents',
                            'agents.id',
                            '=',
                            'affectations_agents.agent_id'
                        )
                        ->whereColumn(
                            'affectations_agents.evenement_id',
                            'evenements.id'
                        )
                        ->where('agents.utilisateur_id', $user->id)
                        ->where('agents.statut', 'ACTIF')
                        ->where('affectations_agents.statut', 'ACTIF')
                        ->whereNull('affectations_agents.date_revocation')
                        ->where(function ($dates) {
                            $dates->whereNull('affectations_agents.date_fin')
                                ->orWhere('affectations_agents.date_fin', '>=', now());
                        });
                });
            }
        });
    }

    /**
     * @param Builder<Model> $query
     * @return Builder<Model>
     */
    public function scopeRelatedEvents(
        Builder $query,
        User $user,
        string $relation = 'evenement'
    ): Builder {
        if ($user->hasRole('ADMIN')) {
            return $query;
        }

        return $query->whereHas(
            $relation,
            fn (Builder $events) => $this->scopeEvents($events, $user),
        );
    }
}