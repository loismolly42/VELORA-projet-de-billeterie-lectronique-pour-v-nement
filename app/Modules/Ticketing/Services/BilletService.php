<?php

namespace App\Modules\Ticketing\Services;

use App\Models\User;
use App\Modules\Commercial\Services\DroitsEvenementService;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\Notifications\Services\AlerteService;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BilletService
{
    public function __construct(
        private readonly EventAccessService $eventAccess,
        private readonly DroitsEvenementService $droits,
        private readonly AlerteService $alertes,
    ) {}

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
        $invitation = Invitation::query()->findOrFail($attributes['invitation_id']);

        return $this->droits->surveillerQuota($invitation->evenement_id, function () use ($invitation, $attributes): Billet {
            $this->droits->exigerCommandePayee($invitation->evenement_id);
            $this->droits->exigerModele($invitation->evenement_id, $invitation->refresh()->modele_id);

            return Billet::query()->create([
                ...$attributes,
                'code_unique' => (string) Str::uuid(),
                'statut' => 'VALIDE',
                'date_generation' => now(),
            ])->refresh()->load('invitation');
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Billet $billet, array $attributes): Billet
    {
        // Réactiver un billet annulé ou changer son type consomme des places.
        return $this->droits->surveillerQuota($billet->invitation->evenement_id, function () use ($billet, $attributes): Billet {
            $billet->update($attributes);

            return $billet->refresh();
        });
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
        $evenementId = $billet->invitation->evenement_id;

        return DB::transaction(function () use ($billet, $user, $metadata, $evenementId): array {
            // Verrou partagé sur l'événement, avant le billet (même ordre que les
            // quotas) : une annulation ne peut pas s'intercaler pendant le scan.
            $annule = Evenement::statutAnnule(
                Evenement::query()->whereKey($evenementId)->sharedLock()->value('statut'),
            );

            $billet = Billet::query()
                ->with('invitation')
                ->lockForUpdate()
                ->findOrFail($billet->id);

            $scannedAt = now();
            $result = 'INVALIDE';

            if ($annule) {
                // Refus journalisé ; le billet reste intact si l'événement est rétabli.
                $result = 'INVALIDE';
            } elseif ($billet->statut === 'VALIDE') {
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

            if ($result === 'DEJA_UTILISE') {
                $this->alertes->billetDejaUtilise($billet);
            }

            return [
                'resultat' => $result,
                'billet' => $billet->refresh()->load('invitation'),
                'date_heure_scan' => $scannedAt,
            ];
        });
    }
}
