<?php

namespace App\Modules\AgentServices\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JournalScanResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'billet_id' => $this->billet_id,
            'agent_id' => $this->agent_id,
            'evenement_id' => $this->evenement_id,
            'resultat' => $this->resultat,
            'appareil' => $this->appareil,
            'date_heure_scan' => $this->date_heure_scan,
            'created_at' => $this->created_at,
            'billet' => $this->whenLoaded('billet', fn () => [
                'id' => $this->billet->id,
                'code_unique' => $this->billet->code_unique,
                'statut' => $this->billet->statut,
            ]),
            'agent' => $this->whenLoaded('agent', fn () => [
                'id' => $this->agent->id,
                'utilisateur_id' => $this->agent->utilisateur_id,
            ]),
        ];
    }
}
