<?php

namespace App\Modules\InvitationManagement\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ModeleVersionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'modele_id' => $this->modele_id,
            ...$this->resource->acces(),
            'nom' => $this->manifest['nom'],
            'taille' => $this->taille,
            'publiee_le' => $this->publiee_le,
            'created_at' => $this->created_at,
        ];
    }
}
