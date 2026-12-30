<?php

namespace App\Modules\InvitationManagement\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ModeleVersion extends Model
{
    protected $table = 'modeles_versions';

    protected $fillable = [
        'modele_id',
        'numero',
        'cle',
        'manifest',
        'empreinte',
        'taille',
        'publiee_le',
    ];

    protected function casts(): array
    {
        return [
            'manifest' => 'array',
            'publiee_le' => 'datetime',
        ];
    }

    public function modele(): BelongsTo
    {
        return $this->belongsTo(ModeleInvitation::class, 'modele_id');
    }

    /** Dossier des fichiers sur le disque privé. */
    public function dossier(): string
    {
        return config('modeles.dossier').'/'.$this->cle;
    }

    /**
     * Ce qu'il faut au frontend pour afficher cette version.
     *
     * @return array<string, mixed>
     */
    public function acces(): array
    {
        return [
            'numero' => $this->numero,
            'cle' => $this->cle,
            'entree' => $this->manifest['entree'],
            'miniature' => $this->manifest['miniature'] ?? null,
            'type' => $this->manifest['type'],
            'fonctions' => $this->manifest['fonctions'],
        ];
    }
}
