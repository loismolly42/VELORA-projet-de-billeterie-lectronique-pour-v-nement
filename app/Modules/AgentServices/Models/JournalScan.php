<?php

namespace App\Modules\AgentServices\Models;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalScan extends Model
{
    protected $table = 'journaux_scans';

    protected $guarded = ['*'];

    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return [
            'date_heure_scan' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function billet(): BelongsTo
    {
        return $this->belongsTo(Billet::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }
}