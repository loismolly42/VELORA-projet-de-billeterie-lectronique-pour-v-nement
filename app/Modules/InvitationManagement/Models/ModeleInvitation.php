<?php

namespace App\Modules\InvitationManagement\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ModeleInvitation extends Model
{
    protected $table = 'modeles_invitations';

    protected $fillable = [
        'nom',
        'description',
        'fichier_fond',
        'configuration',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'configuration' => 'array',
        ];
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class, 'modele_id');
    }
}
