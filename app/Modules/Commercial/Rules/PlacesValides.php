<?php

namespace App\Modules\Commercial\Rules;

use App\Modules\Commercial\Services\Personnes;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Vérifie `personnalisation.places` sans retirer les autres clés. */
class PlacesValides implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_array($value) || ! array_key_exists('places', $value)) {
            return;
        }

        if (filter_var($value['places'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => Personnes::MAXIMUM]]) === false) {
            $fail('Le nombre de personnes doit être un entier entre 1 et '.Personnes::MAXIMUM.'.');
        }
    }
}
