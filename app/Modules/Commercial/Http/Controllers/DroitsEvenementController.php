<?php

namespace App\Modules\Commercial\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Commercial\Services\DroitsEvenementService;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EventAccessService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DroitsEvenementController extends Controller
{
    public function __invoke(
        Request $request,
        Evenement $evenement,
        DroitsEvenementService $droits,
        EventAccessService $acces,
    ): JsonResponse {
        $user = $request->user();

        abort_unless(
            $user->hasRole('ADMIN') || ($user->hasRole('ORGANISATEUR') && $acces->canView($user, $evenement)),
            403,
        );

        return response()->json(['data' => $droits->droits($evenement->id)]);
    }
}
