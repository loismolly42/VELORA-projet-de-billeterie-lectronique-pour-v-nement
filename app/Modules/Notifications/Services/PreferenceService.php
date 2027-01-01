<?php

namespace App\Modules\Notifications\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

/** Catégories d'alertes coupées par chaque administrateur. Les critiques partent toujours. */
class PreferenceService
{
    /** @return list<string> */
    public function desactivees(User $user): array
    {
        $valeur = DB::table('preferences_notifications')->where('user_id', $user->id)->value('categories_desactivees');

        return array_values(array_intersect(AlerteService::CATEGORIES, json_decode((string) $valeur, true) ?: []));
    }

    /** @param  list<string>  $categories */
    public function enregistrer(User $user, array $categories): void
    {
        DB::table('preferences_notifications')->updateOrInsert(
            ['user_id' => $user->id],
            ['categories_desactivees' => json_encode(array_values($categories)), 'created_at' => now(), 'updated_at' => now()],
        );
    }

    /** @return list<int> identifiants des utilisateurs qui ont coupé cette catégorie */
    public static function ontCoupe(string $categorie): array
    {
        return DB::table('preferences_notifications')->get()
            ->filter(fn (object $ligne): bool => in_array($categorie, json_decode((string) $ligne->categories_desactivees, true) ?: [], true))
            ->map(fn (object $ligne): int => (int) $ligne->user_id)
            ->values()->all();
    }
}
