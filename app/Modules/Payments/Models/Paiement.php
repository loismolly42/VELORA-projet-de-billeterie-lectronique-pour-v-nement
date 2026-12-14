<?php

namespace App\Modules\Payments\Models;

use App\Models\User;
use App\Modules\AgentServices\Models\DemandeAgent;
use App\Modules\Commercial\Models\Commande;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Paiement extends Model
{
    protected $table = 'paiements';

    protected $guarded = ['*'];

    protected function casts(): array
    {
        return [
            'montant' => 'decimal:2',
            'date_paiement' => 'datetime',
            'donnees_prestataire' => 'array',
        ];
    }

    public function commande(): BelongsTo
    {
        return $this->belongsTo(Commande::class);
    }

    public function demandeAgent(): BelongsTo
    {
        return $this->belongsTo(DemandeAgent::class, 'demande_agent_id');
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }
}
