<?php

namespace App\Modules\Ticketing\Models;

use App\Modules\AgentServices\Models\JournalScan;
use App\Modules\GuestManagement\Models\Invite;
use App\Modules\InvitationManagement\Models\Invitation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Billet extends Model
{
    protected $table = 'billets';

    protected $fillable = [
        'code_unique',
        'qr_code',
        'type_billet',
        'statut',
        'invitation_id',
        'invite_id',
        'date_generation',
        'date_utilisation',
        'date_expiration',
    ];

    protected function casts(): array
    {
        return [
            'date_generation' => 'datetime',
            'date_utilisation' => 'datetime',
            'date_expiration' => 'datetime',
        ];
    }

    public function invitation(): BelongsTo
    {
        return $this->belongsTo(Invitation::class);
    }

    public function invite(): BelongsTo
    {
        return $this->belongsTo(Invite::class);
    }

    public function journauxScans(): HasMany
    {
        return $this->hasMany(JournalScan::class);
    }
}
