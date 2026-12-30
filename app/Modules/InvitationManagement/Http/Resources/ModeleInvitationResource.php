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
            // Vide : modèle disponible avec toute commande payée.
            'pack_ids' => $this->whenLoaded('packs', fn () => $this->packs->pluck('id')->all()),
            'invitations_count' => $this->whenCounted('invitations'),
            // Modèles importés : version visible par les organisateurs…
            'version_publiee' => $this->whenLoaded('versionPubliee', fn () => $this->versionPubliee?->acces()),
            // … et dernière version importée, réservée à l'aperçu de l'administrateur.
            'derniere_version' => $this->whenLoaded('derniereVersion', fn () => $this->derniereVersion
                ? ['id' => $this->derniereVersion->id, ...$this->derniereVersion->acces()]
                : null),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
