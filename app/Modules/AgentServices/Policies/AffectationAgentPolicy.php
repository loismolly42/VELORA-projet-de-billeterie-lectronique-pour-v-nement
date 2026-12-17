<?php

namespace App\Modules\AgentServices\Policies;

use App\Models\User;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\EventManagement\Services\EventAccessService;

class AffectationAgentPolicy
{
    public function __construct(
        private readonly EventAccessService $eventAccess
    ) {}

    /**
     * L'administrateur dispose de tous les droits.
     */
    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    /**
     * Autorise l'accès à la liste des affectations.
     */
    public function viewAny(User $user): bool
    {
        if (
            $user->hasRole('ORGANISATEUR')
            || $user->hasRole('AGENT')
        ) {
            return true;
        }

        return AffectationAgent::query()
            ->where(function ($query) use ($user) {
                $query->where('utilisateur_id', $user->id)
                    ->orWhere('demandeur_id', $user->id)
                    ->orWhereHas(
                        'agent',
                        fn ($agents) => $agents->where('utilisateur_id', $user->id)
                    );
            })
            ->exists();
    }

    /**
     * Autorise la consultation d'une affectation précise.
     */
    public function view(User $user, AffectationAgent $affectation): bool
    {
        // L'utilisateur affecté peut consulter sa propre affectation,
        // même si elle est encore en attente ou a été refusée.
        if ($affectation->utilisateur_id === $user->id) {
            return true;
        }

        // L'organisateur demandeur peut suivre sa demande.
        if ($affectation->demandeur_id === $user->id) {
            return true;
        }

        // Compatibilité avec les anciennes affectations par agent_id.
        if (
            $affectation->agent
            && $affectation->agent->utilisateur_id === $user->id
        ) {
            return true;
        }

        // Les autres accès dépendent des droits sur l'événement.
        return $this->eventAccess->canView(
            $user,
            $affectation->evenement
        );
    }

    /**
     * Seul un organisateur peut demander une affectation.
     */
    public function create(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR');
    }

    /**
     * La modification directe est interdite.
     * Les changements de statut passent par les actions dédiées.
     */
    public function update(User $user, AffectationAgent $affectation): bool
    {
        return false;
    }

    /**
     * Une affectation ne peut pas être supprimée.
     */
    public function delete(User $user, AffectationAgent $affectation): bool
    {
        return false;
    }
}