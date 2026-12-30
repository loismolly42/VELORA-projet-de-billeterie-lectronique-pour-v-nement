<?php

namespace App\Modules\Commercial\Services;

/**
 * Nombre de personnes qu'un billet fait entrer. C'est le serveur qui compte :
 * déclarer moins de places qu'un couple ne réduit pas le décompte.
 */
final class Personnes
{
    public const MAXIMUM = 100;

    /** Valeur retenue quand aucune place n'est déclarée. */
    private const PAR_DEFAUT = ['COUPLE' => 2, 'FAMILLE' => 4];

    /**
     * @param  array<string, mixed>|null  $personnalisation
     */
    public static function compter(?string $typeInvitation, ?array $personnalisation, ?string $typeBillet = null): int
    {
        $types = array_map(fn (?string $type): string => mb_strtoupper(trim((string) $type)), [$typeInvitation, $typeBillet]);
        $declarees = filter_var($personnalisation['places'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $defaut = max(array_map(fn (string $type): int => self::PAR_DEFAUT[$type] ?? 1, $types));
        $minimum = in_array('COUPLE', $types, true) ? 2 : 1;

        return max($minimum, $declarees === false ? $defaut : $declarees);
    }
}
