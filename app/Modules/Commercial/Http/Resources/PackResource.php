<?php

namespace App\Modules\Commercial\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PackResource extends JsonResource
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
            'quota_invitations' => $this->quota_invitations,
            'nb_agents_autorises' => $this->nb_agents_autorises,
            'prix' => $this->prix,
            'devise' => $this->devise,
            'statut' => $this->statut,
            'commandes_count' => $this->whenCounted('commandes'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
