<?php

namespace App\Modules\AgentServices\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\JournalScan;
use App\Modules\EventManagement\Services\EventAccessService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class JournalScanService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    /**
     * @param  array{evenement_id?: int, resultat?: string, date_debut?: string, date_fin?: string}  $filters
     */
    public function paginate(User $user, array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeRelatedEvents(
                JournalScan::query()->with(['billet', 'agent', 'evenement'])->latest('date_heure_scan'),
                $user,
                'evenement',
            )
            ->when(
                $filters['evenement_id'] ?? null,
                fn ($query, int $eventId) => $query->where('evenement_id', $eventId),
            )
            ->when(
                $filters['resultat'] ?? null,
                fn ($query, string $result) => $query->where('resultat', $result),
            )
            ->when(
                $filters['date_debut'] ?? null,
                fn ($query, string $date) => $query->whereDate('date_heure_scan', '>=', $date),
            )
            ->when(
                $filters['date_fin'] ?? null,
                fn ($query, string $date) => $query->whereDate('date_heure_scan', '<=', $date),
            )
            ->paginate($perPage);
    }
}
