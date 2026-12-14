<?php

namespace App\Modules\AgentServices\Models;

use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AffectationAgent extends Model
{
    protected $table = 'affectations_agents';

    protected $fillable = [
        'agent_id',
        'evenement_id',
        'date_affectation',
        'date_fin',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_affectation' => 'datetime',
            'date_fin' => 'datetime',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }
}
