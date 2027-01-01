<?php

namespace App\Modules\Notifications\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Notifications\Services\AlerteService;
use App\Modules\Notifications\Services\PreferenceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PreferenceController extends Controller
{
    public function show(Request $request, PreferenceService $preferences): JsonResponse
    {
        return $this->reponse($request->user(), $preferences);
    }

    public function update(Request $request, PreferenceService $preferences): JsonResponse
    {
        $categories = $request->validate([
            'desactivees' => ['present', 'array'],
            'desactivees.*' => ['string', 'distinct', Rule::in(AlerteService::CATEGORIES)],
        ])['desactivees'];

        $preferences->enregistrer($request->user(), $categories);

        return $this->reponse($request->user(), $preferences);
    }

    private function reponse(User $user, PreferenceService $preferences): JsonResponse
    {
        $coupees = $preferences->desactivees($user);

        return response()->json(['data' => [
            'categories' => array_map(
                fn (string $code): array => ['code' => $code, 'active' => ! in_array($code, $coupees, true)],
                AlerteService::CATEGORIES,
            ),
            'critiques_toujours_actives' => true,
        ]]);
    }
}
