<?php

namespace App\Modules\AgentServices\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AffectationAgentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            // Identifiants
            'agent_id' => $this->agent_id,
            'utilisateur_id' => $this->utilisateur_id,
            'evenement_id' => $this->evenement_id,
            'demandeur_id' => $this->demandeur_id,
            'validateur_id' => $this->validateur_id,

            // Informations temporelles
            'date_affectation' => $this->date_affectation,
            'date_fin' => $this->date_fin,
            'date_decision' => $this->date_decision,
            'date_revocation' => $this->date_revocation,

            // Décision
            'motif_refus' => $this->motif_refus,
            'statut' => $this->statut,

            // Ancien profil agent (compatibilité)
            'agent' => $this->whenLoaded('agent', function () {
                if (! $this->agent) {
                    return null;
                }

                return [
                    'id' => $this->agent->id,
                    'type_agent' => $this->agent->type_agent,
                    'utilisateur_id' => $this->agent->utilisateur_id,
                    'user' => $this->agent->user ? [
                        'id' => $this->agent->user->id,
                        'nom' => $this->agent->user->nom,
                        'prenom' => $this->agent->user->prenom,
                        'email' => $this->agent->user->email,
                    ] : null,
                ];
            }),

            // Utilisateur affecté
            'utilisateur' => $this->whenLoaded('utilisateur', function () {
                if (! $this->utilisateur) {
                    return null;
                }

                return [
                    'id' => $this->utilisateur->id,
                    'nom' => $this->utilisateur->nom,
                    'prenom' => $this->utilisateur->prenom,
                    'email' => $this->utilisateur->email,
                ];
            }),

            // Organisateur demandeur
            'demandeur' => $this->whenLoaded('demandeur', function () {
                if (! $this->demandeur) {
                    return null;
                }

                return [
                    'id' => $this->demandeur->id,
                    'nom' => $this->demandeur->nom,
                    'prenom' => $this->demandeur->prenom,
                    'email' => $this->demandeur->email,
                ];
            }),

            // Administrateur ayant pris la décision
            'validateur' => $this->whenLoaded('validateur', function () {
                if (! $this->validateur) {
                    return null;
                }

                return [
                    'id' => $this->validateur->id,
                    'nom' => $this->validateur->nom,
                    'prenom' => $this->validateur->prenom,
                    'email' => $this->validateur->email,
                ];
            }),

            // Événement concerné
            'evenement' => $this->whenLoaded('evenement', function () {
                if (! $this->evenement) {
                    return null;
                }

                return [
                    'id' => $this->evenement->id,
                    'nom' => $this->evenement->nom,
                ];
            }),

            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}