<?php

namespace App\Modules\AgentServices\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DemandeAgentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'evenement_id' => $this->evenement_id,
            'utilisateur_id' => $this->utilisateur_id,
            'nombre_agents' => $this->nombre_agents,
            'date_debut' => $this->date_debut,
            'date_fin' => $this->date_fin,
            'lieu_mission' => $this->lieu_mission,
            'description_besoin' => $this->description_besoin,
            'montant' => $this->montant,
            'devise' => $this->devise,
            'statut' => $this->statut,
            'evenement' => $this->whenLoaded('evenement', fn () => [
                'id' => $this->evenement->id,
                'nom' => $this->evenement->nom,
                'date_debut' => $this->evenement->date_debut,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
