<?php

namespace App\Modules\AgentServices\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AffectationAgentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agent_id' => $this->agent_id,
            'evenement_id' => $this->evenement_id,
            'date_affectation' => $this->date_affectation,
            'date_fin' => $this->date_fin,
            'statut' => $this->statut,
            'agent' => $this->whenLoaded('agent', fn () => [
                'id' => $this->agent->id,
                'type_agent' => $this->agent->type_agent,
                'utilisateur_id' => $this->agent->utilisateur_id,
            ]),
            'evenement' => $this->whenLoaded('evenement', fn () => [
                'id' => $this->evenement->id,
                'nom' => $this->evenement->nom,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
