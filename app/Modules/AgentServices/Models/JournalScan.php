<?php

namespace App\Modules\AgentServices\Models;

use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalScan extends Model
{
    protected $table = 'journaux_scans';

    protected $guarded = ['*'];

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

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }
}
