<?php

namespace App\Modules\Commercial\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Réponse volontairement minimale : l'endpoint est public, on ne renvoie pas
// les données personnelles saisies.
class DemandeAccesResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'reference' => $this->reference,
            'statut' => $this->statut,
            'nom_evenement' => $this->nom_evenement,
            'date_evenement' => $this->date_evenement?->toDateString(),
            'created_at' => $this->created_at,
        ];
    }
}
