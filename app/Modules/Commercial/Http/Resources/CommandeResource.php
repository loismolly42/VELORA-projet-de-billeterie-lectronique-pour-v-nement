<?php

namespace App\Modules\Commercial\Http\Resources;

use App\Modules\EventManagement\Http\Resources\EvenementResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommandeResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'utilisateur_id' => $this->utilisateur_id,
            'evenement_id' => $this->evenement_id,
            'pack_id' => $this->pack_id,
            'type_commande' => $this->type_commande,
            'quota_invitations' => $this->quota_invitations,
            'nb_agents_autorises' => $this->nb_agents_autorises,
            'montant' => $this->montant,
            'devise' => $this->devise,
            'statut' => $this->statut,
            'date_commande' => $this->date_commande,
            'evenement' => new EvenementResource($this->whenLoaded('evenement')),
            'pack' => new PackResource($this->whenLoaded('pack')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
