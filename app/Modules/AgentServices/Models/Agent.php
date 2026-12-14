<?php

namespace App\Modules\AgentServices\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Agent extends Model
{
    protected $table = 'agents';

    protected $fillable = [
        'utilisateur_id',
        'type_agent',
        'statut',
        'informations_complementaires',
    ];

    protected function casts(): array
    {
        return [
            'informations_complementaires' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function affectations(): HasMany
    {
        return $this->hasMany(AffectationAgent::class);
    }

    public function journauxScans(): HasMany
    {
        return $this->hasMany(JournalScan::class);
    }
}
