<?php

namespace App\Modules\Ticketing\Services;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BilletService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeRelatedEvents(
                Billet::query()->with('invitation')->latest(),
                $user,
                'invitation.evenement',
            )
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Billet
    {
        return Billet::query()->create([
            ...$attributes,
            'code_unique' => (string) Str::uuid(),
            'statut' => 'VALIDE',
            'date_generation' => now(),
        ])->refresh()->load('invitation');
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Billet $billet, array $attributes): Billet
    {
        $billet->update($attributes);

        return $billet->refresh();
    }

    public function delete(Billet $billet): void
    {
        $billet->delete();
    }

    /**
     * @param  array{appareil?: ?string}  $metadata
     * @return array{resultat: string, billet: Billet, date_heure_scan: Carbon}
     */
    public function scan(Billet $billet, User $user, array $metadata): array
    {
        return DB::transaction(function () use ($billet, $user, $metadata): array {
            $billet = Billet::query()
                ->with('invitation')
                ->lockForUpdate()
                ->findOrFail($billet->id);

            $scannedAt = now();
            $result = 'INVALIDE';

            if ($billet->statut === 'VALIDE') {
                if ($billet->date_expiration?->isPast()) {
                    $billet->statut = 'EXPIRE';
                    $result = 'EXPIRE';
                } else {
                    $billet->statut = 'UTILISE';
                    $billet->date_utilisation = $scannedAt;
                    $result = 'ACCEPTE';
                }

                $billet->save();
            } elseif ($billet->date_utilisation !== null || $billet->statut === 'UTILISE') {
                $result = 'DEJA_UTILISE';
            }

            $agentId = DB::table('agents')
                ->where('utilisateur_id', $user->id)
                ->value('id');

            DB::table('journaux_scans')->insert([
                'billet_id' => $billet->id,
                'agent_id' => $agentId,
                'evenement_id' => $billet->invitation->evenement_id,
                'resultat' => $result,
                'appareil' => $metadata['appareil'] ?? null,
                'date_heure_scan' => $scannedAt,
                'created_at' => $scannedAt,
            ]);

            return [
                'resultat' => $result,
                'billet' => $billet->refresh()->load('invitation'),
                'date_heure_scan' => $scannedAt,
            ];
        });
    }
}
