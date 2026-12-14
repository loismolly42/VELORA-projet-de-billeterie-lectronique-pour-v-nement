<?php

namespace App\Modules\Payments\Services;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class PaiementService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    /**
     * @param  array{statut?: string, methode?: string, date_debut?: string, date_fin?: string}  $filters
     */
    public function paginate(User $user, array $filters, int $perPage): LengthAwarePaginator
    {
        $query = Paiement::query()
            ->with(['commande.evenement', 'demandeAgent.evenement'])
            ->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_id', $user->id)
                ->where(function ($payments) use ($user): void {
                    $payments
                        ->whereHas(
                            'commande.evenement',
                            fn ($events) => $this->eventAccess->scopeEvents($events, $user),
                        )
                        ->orWhereHas(
                            'demandeAgent.evenement',
                            fn ($events) => $this->eventAccess->scopeEvents($events, $user),
                        );
                });
        }

        return $query
            ->when(
                $filters['statut'] ?? null,
                fn ($query, string $status) => $query->where('statut', $status),
            )
            ->when(
                $filters['methode'] ?? null,
                fn ($query, string $method) => $query->where('methode', $method),
            )
            ->when(
                $filters['date_debut'] ?? null,
                fn ($query, string $date) => $query->whereDate('created_at', '>=', $date),
            )
            ->when(
                $filters['date_fin'] ?? null,
                fn ($query, string $date) => $query->whereDate('created_at', '<=', $date),
            )
            ->paginate($perPage);
    }
}
