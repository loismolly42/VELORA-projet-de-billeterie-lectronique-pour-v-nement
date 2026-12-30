<?php

namespace App\Modules\Commercial\Models;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Commande extends Model
{
    /** Statuts qu'un administrateur peut écrire lui-même. */
    public const STATUTS_MANUELS = ['EN_ATTENTE', 'ANNULEE', 'REFUSEE'];

    protected $table = 'commandes';

    protected $fillable = [
        'reference',
        'utilisateur_id',
        'evenement_id',
        'pack_id',
        'type_commande',
        'quota_invitations',
        'nb_agents_autorises',
        'montant',
        'devise',
        'statut',
        'date_commande',
    ];

    protected function casts(): array
    {
        return [
            'quota_invitations' => 'integer',
            'nb_agents_autorises' => 'integer',
            'montant' => 'decimal:2',
            'date_commande' => 'datetime',
        ];
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    public function evenement(): BelongsTo
    {
        return $this->belongsTo(Evenement::class, 'evenement_id');
    }

    public function pack(): BelongsTo
    {
        return $this->belongsTo(Pack::class);
    }
}
