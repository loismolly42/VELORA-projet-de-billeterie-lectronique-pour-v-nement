<?php

namespace App\Modules\InvitationManagement\Http\Resources;

use App\Modules\EventManagement\Http\Resources\EvenementResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvitationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'evenement_id' => $this->evenement_id,
            'modele_id' => $this->modele_id,
            'type_invitation' => $this->type_invitation,
            'canal_envoi' => $this->canal_envoi,
            'date_creation' => $this->date_creation,
            'date_envoi' => $this->date_envoi,
            'statut' => $this->statut,
            'personnalisation' => $this->personnalisation,
            'configuration_snapshot' => $this->configuration_snapshot,
            // Le lien de l'invité n'est pas communiqué aux agents.
            'jeton_acces' => $this->when(
                $request->user()?->hasRole('ORGANISATEUR') || $request->user()?->hasRole('ADMIN'),
                fn () => $this->jeton_acces,
            ),
            'modele_version' => $this->whenLoaded('modeleVersion', fn () => $this->modeleVersion?->acces()),
            'reponse_rsvp' => $this->reponse_rsvp,
            'date_reponse' => $this->date_reponse,
            'evenement' => new EvenementResource($this->whenLoaded('evenement')),
            'modele' => new ModeleInvitationResource($this->whenLoaded('modele')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
