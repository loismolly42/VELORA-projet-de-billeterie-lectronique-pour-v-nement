<?php

namespace App\Modules\AccessManagement\Services;

use App\Models\User;
use App\Modules\AccessManagement\Models\HistoriqueAction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class HistoriqueActionService
{
    /**
     * @param  array{module?: string, action?: string, date_debut?: string, date_fin?: string}  $filters
     */
    public function paginate(User $user, array $filters, int $perPage): LengthAwarePaginator
    {
        $query = HistoriqueAction::query()->with('user')->latest('created_at')->latest('id');

        if (! $user->hasRole('ADMIN')) {
            $query->where('user_id', $user->id);
        }

        return $query
            ->when(
                $filters['module'] ?? null,
                fn ($query, string $module) => $query->where('module', $module),
            )
            ->when(
                $filters['action'] ?? null,
                fn ($query, string $action) => $query->where('action', $action),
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
