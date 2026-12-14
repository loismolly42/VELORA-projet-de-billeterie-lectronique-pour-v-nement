<?php

namespace App\Modules\EventManagement\Models;

use App\Modules\Organization\Models\Organisation;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Evenement extends Model
{
    protected $table = 'evenements';

    protected $fillable = [
        'nom',
        'description',
        'type_evenement',
        'date_debut',
        'date_fin',
        'lieu',
        'adresse',
        'statut',
        'organisation_id',
    ];

    protected function casts(): array
    {
        return [
            'date_debut' => 'datetime',
            'date_fin' => 'datetime',
        ];
    }

    public function organisation(): BelongsTo
    {
        return $this->belongsTo(Organisation::class, 'organisation_id');
    }
}
