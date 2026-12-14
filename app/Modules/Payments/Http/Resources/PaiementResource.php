<?php

namespace App\Modules\Payments\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaiementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'commande_id' => $this->commande_id,
            'demande_agent_id' => $this->demande_agent_id,
            'utilisateur_id' => $this->utilisateur_id,
            'montant' => $this->montant,
            'devise' => $this->devise,
            'methode' => $this->methode,
            'reference_transaction' => $this->reference_transaction,
            'statut' => $this->statut,
            'date_paiement' => $this->date_paiement,
            'donnees_prestataire' => $this->when(
                $request->user()?->hasRole('ADMIN'),
                $this->donnees_prestataire,
            ),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
