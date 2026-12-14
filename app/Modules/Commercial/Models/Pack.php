<?php

namespace App\Modules\Commercial\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pack extends Model
{
    protected $table = 'packs';

    protected $fillable = [
        'nom',
        'description',
        'quota_invitations',
        'nb_agents_autorises',
        'prix',
        'devise',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'quota_invitations' => 'integer',
            'nb_agents_autorises' => 'integer',
            'prix' => 'decimal:2',
        ];
    }

    public function commandes(): HasMany
    {
        return $this->hasMany(Commande::class);
    }
}
