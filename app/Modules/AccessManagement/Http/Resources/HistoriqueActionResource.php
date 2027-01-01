<?php

namespace App\Modules\AccessManagement\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HistoriqueActionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'administrateur' => $this->whenLoaded('user', fn () => $this->user
                ? trim($this->user->prenom.' '.$this->user->nom)
                : ($this->nouvelles_valeurs['auteur'] ?? null)),
            'action' => $this->action,
            'module' => $this->module,
            'entite_type' => $this->entite_type,
            'entite_id' => $this->entite_id,
            'description' => $this->description,
            'anciennes_valeurs' => $this->anciennes_valeurs,
            'nouvelles_valeurs' => $this->nouvelles_valeurs,
            'adresse_ip' => $this->adresse_ip,
            'user_agent' => $this->user_agent,
            'created_at' => $this->created_at,
        ];
    }
}
