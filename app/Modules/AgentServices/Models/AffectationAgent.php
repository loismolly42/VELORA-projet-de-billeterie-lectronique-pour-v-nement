<?php

namespace App\Modules\AgentServices\Models;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AffectationAgent extends Model
{
    protected $table = 'affectations_agents';

    protected $fillable = [
        'agent_id',
        'utilisateur_id',
        'evenement_id',
        'demandeur_id',
        'validateur_id',
        'date_affectation',
        'date_fin',
        'date_decision',
        'date_revocation',
        'motif_refus',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_affectation' => 'datetime',
            'date_fin' => 'datetime',
            'date_decision' => 'datetime',
            'date_revocation' => 'datetime',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function demandeur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'demandeur_id');
    }

    public function validateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validateur_id');
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }
}