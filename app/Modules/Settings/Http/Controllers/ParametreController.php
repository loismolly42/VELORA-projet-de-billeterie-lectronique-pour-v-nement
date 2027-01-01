<?php

namespace App\Modules\Settings\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AccessManagement\Services\JournalService;
use App\Modules\Commercial\Services\Personnes;
use App\Modules\Settings\Http\Requests\UpdateParametreRequest;
use App\Modules\Settings\Models\Parametre;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ParametreController extends Controller
{
    /** Lecture publique : site vitrine et consultation avant commande. */
    public function show(): JsonResponse
    {
        return response()->json(['data' => Parametre::courant()->publics()]);
    }

    public function update(UpdateParametreRequest $request, JournalService $journal): JsonResponse
    {
        $parametre = DB::transaction(function () use ($request, $journal): Parametre {
            $parametre = Parametre::query()->lockForUpdate()->first() ?? new Parametre;
            $parametre->fill($request->validated());
            $modifies = array_keys($parametre->getDirty());

            if ($modifies === []) {
                return $parametre;
            }

            $anciens = collect($modifies)->mapWithKeys(fn (string $champ): array => [$champ => $parametre->getOriginal($champ)])->all();
            $conditions = in_array('conditions_vente', $modifies, true);

            if ($conditions) {
                $parametre->conditions_mises_a_jour_le = now();
            }

            $parametre->save();
            $journal->enregistrer(
                'PARAMETRES', 'MODIFICATION', 'parametres', $parametre->id,
                $conditions && count($modifies) === 1 ? 'Conditions de vente mises à jour' : 'Coordonnées et informations de la plateforme mises à jour',
                $anciens,
                $parametre->only($modifies),
            );

            return $parametre;
        });

        return response()->json(['data' => $parametre->publics()]);
    }

    /** Règles que le serveur applique réellement (consultation seule). */
    public function regles(): JsonResponse
    {
        return response()->json(['data' => [
            'places_par_type' => ['STANDARD' => 1, ...Personnes::PAR_DEFAUT],
            'places_maximum' => Personnes::MAXIMUM,
            'mot_de_passe_minimum' => 8,
            'connexions_par_minute' => 10,
            'inscriptions_par_minute' => 5,
            'invitation_publique_par_minute' => 30,
            'modele_archive_max_mo' => intdiv((int) config('modeles.archive_max_ko'), 1024),
            'modele_decompresse_max_mo' => intdiv((int) config('modeles.decompresse_max_octets'), 1024 * 1024),
            'modele_fichiers_max' => (int) config('modeles.fichiers_max'),
        ]]);
    }
}
