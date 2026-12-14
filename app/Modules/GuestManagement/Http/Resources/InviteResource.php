<?php

namespace App\Modules\GuestManagement\Http\Resources;

use App\Modules\EventManagement\Http\Resources\EvenementResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InviteResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'prenom' => $this->prenom,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'statut' => $this->statut,
            'evenement_id' => $this->evenement_id,
            'evenement' => new EvenementResource($this->whenLoaded('evenement')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
