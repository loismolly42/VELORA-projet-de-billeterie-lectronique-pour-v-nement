<?php

namespace App\Modules\InvitationManagement\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ModeleInvitationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'description' => $this->description,
            'fichier_fond' => $this->fichier_fond,
            'configuration' => $this->configuration,
            'statut' => $this->statut,
            'invitations_count' => $this->whenCounted('invitations'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
