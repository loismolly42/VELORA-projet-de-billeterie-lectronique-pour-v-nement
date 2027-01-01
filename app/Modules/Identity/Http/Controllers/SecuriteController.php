<?php

namespace App\Modules\Identity\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\AccessManagement\Services\JournalService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/** Mot de passe et sessions du compte connecté. */
class SecuriteController extends Controller
{
    /** Durée du cookie de session côté interface : au-delà, un jeton ne sert plus. */
    private const JOURS_SESSION = 7;

    public function sessions(Request $request): JsonResponse
    {
        return response()->json(['data' => [
            'autres_sessions' => $this->autres($request->user())
                ->where('created_at', '>=', now()->subDays(self::JOURS_SESSION))->count(),
        ]]);
    }

    public function deconnecterAutres(Request $request, JournalService $journal): JsonResponse
    {
        $fermees = $this->autres($request->user())->delete();

        $journal->enregistrer('SECURITE', 'SESSIONS_DECONNECTEES', 'utilisateur', $request->user()->id,
            'Autres sessions du compte déconnectées', null, ['nombre' => $fermees]);

        return response()->json(['data' => ['autres_sessions' => 0]]);
    }

    public function motDePasse(Request $request): JsonResponse
    {
        $donnees = $request->validate([
            'mot_de_passe_actuel' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed', 'different:mot_de_passe_actuel'],
        ]);
        $user = $request->user();

        if (! Hash::check($donnees['mot_de_passe_actuel'], $user->password)) {
            throw ValidationException::withMessages(['mot_de_passe_actuel' => ['Le mot de passe actuel est incorrect.']]);
        }

        $user->update(['password' => $donnees['password']]);

        return response()->json(['message' => 'Mot de passe modifié.']);
    }

    private function autres(User $user): Builder
    {
        return $user->tokens()->getQuery()->whereKeyNot($user->currentAccessToken()->id);
    }
}
