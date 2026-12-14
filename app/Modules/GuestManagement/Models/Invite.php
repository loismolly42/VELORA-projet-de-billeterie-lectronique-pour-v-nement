<?php

namespace App\Modules\GuestManagement\Models;

use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invite extends Model
{
    protected $table = 'invites';

    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'statut',
        'evenement_id',
    ];

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }

    public function billets(): HasMany
    {
        return $this->hasMany(Billet::class, 'invite_id');
    }
}
