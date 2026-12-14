<?php

namespace App\Modules\Organization\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrganisationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'type_organisation' => $this->type_organisation,
            'adresse' => $this->adresse,
            'telephone' => $this->telephone,
            'email' => $this->email,
            'utilisateur_responsable_id' => $this->utilisateur_responsable_id,
            'responsable' => $this->whenLoaded('responsable', fn (): array => [
                'id' => $this->responsable->id,
                'nom' => $this->responsable->nom,
                'prenom' => $this->responsable->prenom,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
