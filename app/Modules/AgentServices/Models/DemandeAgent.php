<?php

namespace App\Modules\AgentServices\Models;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DemandeAgent extends Model
{
    protected $table = 'demandes_agents';

    protected $fillable = [
        'evenement_id',
        'utilisateur_id',
        'nombre_agents',
        'date_debut',
        'date_fin',
        'lieu_mission',
        'description_besoin',
        'montant',
        'devise',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'datetime',
            'date_fin' => 'datetime',
            'montant' => 'decimal:2',
        ];
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
