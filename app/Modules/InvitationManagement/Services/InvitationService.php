<?php

namespace App\Modules\InvitationManagement\Services;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class InvitationService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeRelatedEvents(
                Invitation::query()->with(['evenement', 'modele'])->latest(),
                $user,
            )
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Invitation
    {
        return DB::transaction(function () use ($attributes): Invitation {
            $template = isset($attributes['modele_id'])
                ? ModeleInvitation::query()->findOrFail($attributes['modele_id'])
                : null;

            $invitation = new Invitation([
                ...$attributes,
                'reference' => (string) Str::ulid(),
                'date_creation' => now(),
                'configuration_snapshot' => $template?->configuration,
                'statut' => $attributes['statut'] ?? 'CREEE',
            ]);
            // Jamais fourni par le client : il protège le lien de l'invité.
            $invitation->forceFill(['jeton_acces' => Str::random(40)])->save();

            return $invitation->refresh();
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Invitation $invitation, array $attributes): Invitation
    {
        // Changement de modèle : la copie de sa configuration est rafraîchie.
        if (array_key_exists('modele_id', $attributes) && $attributes['modele_id'] != $invitation->modele_id) {
            $attributes['configuration_snapshot'] = $attributes['modele_id']
                ? ModeleInvitation::query()->findOrFail($attributes['modele_id'])->configuration
                : null;
        }

        $invitation->update($attributes);

        return $invitation->refresh();
    }

    public function delete(Invitation $invitation): void
    {
        DB::transaction(function () use ($invitation): void {
            if (DB::table('billets')->where('invitation_id', $invitation->id)->exists()) {
                abort(409, 'Impossible de supprimer une invitation qui possède des billets.');
            }

            $invitation->delete();
        });
    }
}
