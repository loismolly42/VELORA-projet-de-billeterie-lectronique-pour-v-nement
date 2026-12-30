<?php

namespace App\Modules\InvitationManagement\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Strict minimum envoyé à l'invité : ni téléphone, ni e-mail, ni autres invités.
class PublicInvitationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $billet = $this->billets->first();
        $evenement = $this->evenement;

        return [
            'evenement' => [
                'nom' => $evenement->nom,
                'type_evenement' => $evenement->type_evenement,
                'date_debut' => $evenement->date_debut,
                'date_fin' => $evenement->date_fin,
                'lieu' => $evenement->lieu,
                'adresse' => $evenement->adresse,
                'statut' => $evenement->statut,
            ],
            'invite' => $billet->invite ? [
                'nom' => $billet->invite->nom,
                'prenom' => $billet->invite->prenom,
            ] : null,
            'billet' => [
                'code_unique' => $billet->code_unique,
                'type_billet' => $billet->type_billet,
                'statut' => $billet->statut,
            ],
            'personnalisation' => $this->personnalisation,
            'configuration' => $this->configuration_snapshot,
            // Modèle importé : la version figée à la génération, pas la dernière publiée.
            'modele_importe' => $this->modeleVersion?->acces(),
            'reponse_rsvp' => $this->reponse_rsvp,
        ];
    }
}
