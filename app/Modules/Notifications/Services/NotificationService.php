<?php

namespace App\Modules\Notifications\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/** Lecture et gestion des notifications ; chacun n'accède qu'aux siennes. */
class NotificationService
{
    /**
     * @param  array<string, mixed>  $filtres
     */
    public function paginate(User $user, array $filtres, int $perPage): LengthAwarePaginator
    {
        return $this->siennes($user)
            ->when($filtres['categorie'] ?? null, fn ($query, $valeur) => $query->where('data->categorie', $valeur))
            ->when($filtres['priorite'] ?? null, fn ($query, $valeur) => $query->where('data->priorite', $valeur))
            ->when(isset($filtres['lue']), fn ($query) => (bool) $filtres['lue'] ? $query->whereNotNull('read_at') : $query->whereNull('read_at'))
            ->when($filtres['depuis'] ?? null, fn ($query, $date) => $query->where('created_at', '>=', $this->date($date)))
            ->when($filtres['q'] ?? null, function ($query, $texte): void {
                $motif = '%'.addcslashes(mb_strtolower($texte), '%_\\').'%';

                $query->where(function ($query) use ($motif): void {
                    foreach (['data->titre', 'data->message', 'data->entite'] as $champ) {
                        $colonne = DB::connection()->getQueryGrammar()->wrap($champ);
                        $query->orWhereRaw("lower({$colonne}) like ? escape ?", [$motif, '\\']);
                    }
                });
            })
            ->latest()
            ->orderByDesc('id')
            ->paginate($perPage);
    }

    /**
     * @return array{total: int, non_lues: int, importantes: int, aujourdhui: int}
     */
    public function compteurs(User $user, ?string $debutJour): array
    {
        $debut = $debutJour ? $this->date($debutJour) : now()->startOfDay();

        return [
            'total' => $this->siennes($user)->count(),
            'non_lues' => $this->siennes($user)->whereNull('read_at')->count(),
            'importantes' => $this->siennes($user)->whereIn('data->priorite', ['CRITIQUE', 'IMPORTANTE'])->count(),
            'aujourdhui' => $this->siennes($user)->where('created_at', '>=', $debut)->count(),
        ];
    }

    public function trouver(User $user, string $id): DatabaseNotification
    {
        return $this->siennes($user)->findOrFail($id);
    }

    /**
     * @param  list<string>|null  $ids  Toutes les notifications si null.
     */
    public function marquerLues(User $user, ?array $ids): int
    {
        return $this->siennes($user)
            ->whereNull('read_at')
            ->when($ids !== null, fn ($query) => $query->whereIn('id', $ids))
            ->update(['read_at' => now()]);
    }

    private function siennes(User $user): Builder
    {
        return DatabaseNotification::query()
            ->where('notifiable_type', $user->getMorphClass())
            ->where('notifiable_id', $user->getKey());
    }

    private function date(string $valeur): Carbon
    {
        return Carbon::parse($valeur)->setTimezone(config('app.timezone'));
    }
}
