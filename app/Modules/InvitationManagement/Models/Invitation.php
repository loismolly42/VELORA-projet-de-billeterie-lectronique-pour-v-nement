<?php

namespace App\Modules\InvitationManagement\Models;

use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invitation extends Model
{
    protected $table = 'invitations';

    protected $fillable = [
        'reference',
        'evenement_id',
        'modele_id',
        'modele_version_id',
        'type_invitation',
        'canal_envoi',
        'date_creation',
        'date_envoi',
        'statut',
        'personnalisation',
        'configuration_snapshot',
        'reponse_rsvp',
        'date_reponse',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'datetime',
            'date_envoi' => 'datetime',
            'personnalisation' => 'array',
            'configuration_snapshot' => 'array',
            'date_reponse' => 'datetime',
        ];
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }

    public function modele(): BelongsTo
    {
        return $this->belongsTo(ModeleInvitation::class, 'modele_id');
    }

    public function modeleVersion(): BelongsTo
    {
        return $this->belongsTo(ModeleVersion::class, 'modele_version_id');
    }

    public function billets(): HasMany
    {
        return $this->hasMany(Billet::class);
    }
}
