<?php

namespace App\Modules\InvitationManagement\Models;

use App\Modules\Commercial\Models\Pack;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ModeleInvitation extends Model
{
    protected $table = 'modeles_invitations';

    /** Valeur de `configuration.composant` pour un modèle importé par ZIP. */
    public const IMPORTE = 'importe';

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

    /** Packs qui débloquent ce modèle ; aucun : disponible pour tous. */
    public function packs(): BelongsToMany
    {
        return $this->belongsToMany(Pack::class, 'modele_pack', 'modele_id', 'pack_id');
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(Invitation::class, 'modele_id');
    }

    public function versions(): HasMany
    {
        return $this->hasMany(ModeleVersion::class, 'modele_id');
    }

    public function versionPubliee(): BelongsTo
    {
        return $this->belongsTo(ModeleVersion::class, 'version_publiee_id');
    }

    /** Dernière version importée, publiée ou non (aperçu administrateur). */
    public function derniereVersion(): HasOne
    {
        return $this->hasOne(ModeleVersion::class, 'modele_id')->ofMany('numero', 'max');
    }

    public function estImporte(): bool
    {
        return ($this->configuration['composant'] ?? null) === self::IMPORTE;
    }
}
