<?php

namespace App\Modules\Settings\Models;

use Illuminate\Database\Eloquent\Model;

/** Réglages de la plateforme : une seule ligne. */
class Parametre extends Model
{
    public const CHAMPS = ['contact_email', 'contact_telephone', 'adresse', 'description', 'conditions_vente'];

    protected $table = 'parametres';

    protected $fillable = self::CHAMPS;

    protected function casts(): array
    {
        return ['conditions_mises_a_jour_le' => 'datetime'];
    }

    public static function courant(): self
    {
        return self::query()->first() ?? new self;
    }

    /** @return array<string, mixed> */
    public function publics(): array
    {
        return [
            ...collect(self::CHAMPS)->mapWithKeys(fn (string $champ): array => [$champ => $this->{$champ}])->all(),
            'conditions_mises_a_jour_le' => $this->conditions_mises_a_jour_le,
        ];
    }
}
