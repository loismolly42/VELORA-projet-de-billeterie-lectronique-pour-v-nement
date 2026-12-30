<?php

namespace App\Modules\AgentServices\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\Commercial\Services\DroitsEvenementService;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EventAccessService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AffectationAgentService
{
    public function __construct(
        private readonly EventAccessService $eventAccess,
        private readonly DroitsEvenementService $droits,
    ) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        $query = AffectationAgent::query()
            ->with([
                'agent.user',
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ])
            ->latest();

        if ($user->hasRole('ADMIN')) {
            // L'administrateur voit toutes les affectations.
        } elseif ($user->hasRole('ORGANISATEUR')) {
            $query->whereHas(
                'evenement',
                fn ($events) => $this->eventAccess->scopeEvents($events, $user)
            );
        } else {
            $query->where(function ($query) use ($user) {
                $query->where('utilisateur_id', $user->id)
                    ->orWhereHas(
                        'agent',
                        fn ($agents) => $agents->where('utilisateur_id', $user->id)
                    );
            });
        }

        return $query->paginate($perPage);
    }

    /**
     * Demande d'affectation envoyée par un organisateur.
     */
    public function createRequest(
        User $organisateur,
        array $attributes
    ): AffectationAgent {
        if (! $organisateur->hasRole('ORGANISATEUR')) {
            abort(403, 'Seul un organisateur peut demander une affectation.');
        }

        return DB::transaction(function () use ($organisateur, $attributes) {
            $evenement = Evenement::query()
                ->lockForUpdate()
                ->findOrFail($attributes['evenement_id']);

            if (! $this->eventAccess->canView($organisateur, $evenement)) {
                abort(403, 'Vous ne pouvez pas affecter un utilisateur à cet événement.');
            }

            $this->ensureAssignableUser($attributes['utilisateur_id']);

            $this->ensureNoExistingAssignment(
                $attributes['utilisateur_id'],
                $evenement->id
            );

            $this->droits->exigerPlaceAgent($evenement->id);

            return AffectationAgent::query()->create([
                'utilisateur_id' => $attributes['utilisateur_id'],
                'evenement_id' => $evenement->id,
                'demandeur_id' => $organisateur->id,
                'date_affectation' => now(),
                'statut' => 'EN_ATTENTE',
            ])->load([
                'utilisateur',
                'demandeur',
                'evenement',
            ]);
        });
    }

    /**
     * Affectation directe créée par un administrateur.
     */
    public function createDirect(
        User $admin,
        array $attributes
    ): AffectationAgent {
        if (! $admin->hasRole('ADMIN')) {
            abort(403);
        }

        return DB::transaction(function () use ($admin, $attributes) {
            $evenement = Evenement::query()
                ->lockForUpdate()
                ->findOrFail($attributes['evenement_id']);

            $this->ensureAssignableUser($attributes['utilisateur_id']);

            $this->ensureNoExistingAssignment(
                $attributes['utilisateur_id'],
                $evenement->id
            );

            $this->droits->exigerPlaceAgent($evenement->id);

            return AffectationAgent::query()->create([
                'utilisateur_id' => $attributes['utilisateur_id'],
                'evenement_id' => $evenement->id,
                'demandeur_id' => $admin->id,
                'validateur_id' => $admin->id,
                'date_affectation' => now(),
                'date_decision' => now(),
                'statut' => 'ACTIF',
            ])->load([
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ]);
        });
    }

    /**
     * Validation d'une demande par l'administrateur.
     */
    public function approve(
        User $admin,
        AffectationAgent $affectation
    ): AffectationAgent {
        if (! $admin->hasRole('ADMIN')) {
            abort(403);
        }

        return DB::transaction(function () use ($admin, $affectation) {
            $evenement = Evenement::query()
                ->lockForUpdate()
                ->findOrFail($affectation->evenement_id);

            $affectation = AffectationAgent::query()
                ->lockForUpdate()
                ->findOrFail($affectation->id);

            if ($affectation->statut !== 'EN_ATTENTE') {
                throw ValidationException::withMessages([
                    'affectation' => 'Cette demande a déjà été traitée.',
                ]);
            }

            // La demande en cours ne compte pas contre elle-même.
            $this->droits->exigerPlaceAgent($evenement->id, ['ACTIF']);

            $this->ensureAssignableUser($affectation->utilisateur_id);

            $this->ensureNoOtherActiveAssignment(
                $affectation->utilisateur_id,
                $evenement->id,
                $affectation->id
            );

            $affectation->update([
                'statut' => 'ACTIF',
                'validateur_id' => $admin->id,
                'date_decision' => now(),
                'motif_refus' => null,
                'date_revocation' => null,
            ]);

            return $affectation->refresh()->load([
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ]);
        });
    }

    /**
     * Refus d'une demande par l'administrateur.
     */
    public function reject(
        User $admin,
        AffectationAgent $affectation,
        string $motif
    ): AffectationAgent {
        if (! $admin->hasRole('ADMIN')) {
            abort(403);
        }

        return DB::transaction(function () use ($admin, $affectation, $motif) {
            $affectation = AffectationAgent::query()
                ->lockForUpdate()
                ->findOrFail($affectation->id);

            if ($affectation->statut !== 'EN_ATTENTE') {
                throw ValidationException::withMessages([
                    'affectation' => 'Seule une demande en attente peut être refusée.',
                ]);
            }

            $affectation->update([
                'statut' => 'REFUSE',
                'validateur_id' => $admin->id,
                'date_decision' => now(),
                'motif_refus' => $motif,
            ]);

            return $affectation->refresh()->load([
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ]);
        });
    }

    /**
     * Révocation d'une affectation active.
     */
    public function revoke(
        User $admin,
        AffectationAgent $affectation
    ): AffectationAgent {
        if (! $admin->hasRole('ADMIN')) {
            abort(403);
        }

        return DB::transaction(function () use ($affectation) {
            $affectation = AffectationAgent::query()
                ->lockForUpdate()
                ->findOrFail($affectation->id);

            if ($affectation->statut !== 'ACTIF') {
                throw ValidationException::withMessages([
                    'affectation' => 'Seule une affectation active peut être révoquée.',
                ]);
            }

            $affectation->update([
                'statut' => 'REVOQUE',
                'date_revocation' => now(),
            ]);

            return $affectation->refresh()->load([
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ]);
        });
    }

    /**
     * Vérifie que l'utilisateur existe et que son compte est actif.
     */
    private function ensureAssignableUser(int $userId): void
    {
        $user = User::query()->find($userId);

        if (! $user || $user->statut !== 'ACTIF') {
            throw ValidationException::withMessages([
                'utilisateur_id' => 'Cet utilisateur n’existe pas ou son compte est inactif.',
            ]);
        }
    }

    /**
     * Empêche plusieurs demandes en attente ou affectations actives.
     */
    private function ensureNoExistingAssignment(
        int $userId,
        int $eventId
    ): void {
        $exists = AffectationAgent::query()
            ->where('utilisateur_id', $userId)
            ->where('evenement_id', $eventId)
            ->whereIn('statut', ['EN_ATTENTE', 'ACTIF'])
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'utilisateur_id' => 'Cet utilisateur possède déjà une demande ou une affectation pour cet événement.',
            ]);
        }
    }

    /**
     * Empêche la validation si une autre affectation est déjà active.
     */
    private function ensureNoOtherActiveAssignment(
        int $userId,
        int $eventId,
        int $currentAssignmentId
    ): void {
        $exists = AffectationAgent::query()
            ->where('utilisateur_id', $userId)
            ->where('evenement_id', $eventId)
            ->where('statut', 'ACTIF')
            ->where('id', '!=', $currentAssignmentId)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'affectation' => 'Cet utilisateur possède déjà une affectation active pour cet événement.',
            ]);
        }
    }
}
