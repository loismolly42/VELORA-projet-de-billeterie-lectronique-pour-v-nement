<?php

namespace App\Modules\InvitationManagement\Services;

use App\Models\User;
use App\Modules\Commercial\Services\DroitsEvenementService;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class InvitationService
{
    public function __construct(
        private readonly EventAccessService $eventAccess,
        private readonly DroitsEvenementService $droits,
    ) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeRelatedEvents(
                Invitation::query()->with(['evenement', 'modele', 'modeleVersion'])->latest(),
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
            $evenementId = (int) $attributes['evenement_id'];
            $this->droits->verrouiller($evenementId);
            $this->droits->exigerModele($evenementId, isset($attributes['modele_id']) ? (int) $attributes['modele_id'] : null);
            // Préparer reste libre ; marquer comme envoyée exige une commande payée.
            if (! empty($attributes['date_envoi'])) {
                $this->droits->exigerCommandePayee($evenementId);
            }

            $template = isset($attributes['modele_id'])
                ? ModeleInvitation::query()->findOrFail($attributes['modele_id'])
                : null;

            $invitation = new Invitation([
                ...$attributes,
                'reference' => (string) Str::ulid(),
                'date_creation' => now(),
                'configuration_snapshot' => $template?->configuration,
                // Modèle importé : la version publiée est figée sur l'invitation.
                ...($template?->version_publiee_id ? ['modele_version_id' => $template->version_publiee_id] : []),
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
        return $this->droits->surveillerQuota($invitation->evenement_id, function () use ($invitation, $attributes): Invitation {
            $invitation->refresh();

            if (array_key_exists('modele_id', $attributes) && $attributes['modele_id'] != $invitation->modele_id) {
                $this->droits->exigerModele($invitation->evenement_id, $attributes['modele_id'] ? (int) $attributes['modele_id'] : null);
            }
            if (! empty($attributes['date_envoi'])) {
                $this->droits->exigerCommandePayee($invitation->evenement_id);
            }

            // Changement de modèle : la copie de sa configuration est rafraîchie.
            if (array_key_exists('modele_id', $attributes) && $attributes['modele_id'] != $invitation->modele_id) {
                $template = $attributes['modele_id']
                    ? ModeleInvitation::query()->findOrFail($attributes['modele_id'])
                    : null;
                $attributes['configuration_snapshot'] = $template?->configuration;
                $attributes['modele_version_id'] = $template?->version_publiee_id;
            }

            $invitation->update($attributes);

            return $invitation->refresh();
        });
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
