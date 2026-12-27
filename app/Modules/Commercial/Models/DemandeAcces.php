<?php

namespace App\Modules\Commercial\Models;

use Illuminate\Database\Eloquent\Model;

class DemandeAcces extends Model
{
    public const STATUT_NOUVELLE = 'NOUVELLE';

    protected $table = 'demandes_acces';

    protected $fillable = [
        'reference',
        'prenom',
        'nom',
        'email',
        'whatsapp',
        'ville_pays_residence',
        'source_decouverte',
        'source_decouverte_precision',
        'nom_evenement',
        'type_evenement',
        'type_evenement_precision',
        'duree_evenement',
        'date_evenement',
        'date_fin_evenement',
        'heure_debut',
        'heure_fin',
        'pays_evenement',
        'ville_evenement',
        'lieu_reception',
        'nombre_invites',
        'services',
        'nombre_agents',
        'demande_conseil',
        'budget_estimatif',
        'besoins_particuliers',
        'commentaires',
        'statut',
        'langue',
    ];

    protected function casts(): array
    {
        return [
            'date_evenement' => 'date',
            'date_fin_evenement' => 'date',
            'nombre_invites' => 'integer',
            'nombre_agents' => 'integer',
            'services' => 'array',
            'demande_conseil' => 'boolean',
        ];
    }
}
