<?php

namespace App\Modules\Organization\Models;

use App\Models\User;
use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Organisation extends Model
{
    protected $table = 'organisations';

    protected $fillable = [
        'nom',
        'type_organisation',
        'adresse',
        'telephone',
        'email',
        'utilisateur_responsable_id',
    ];

    public function responsable(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_responsable_id');
    }

    public function evenements(): HasMany
    {
        return $this->hasMany(Evenement::class, 'organisation_id');
    }
}
