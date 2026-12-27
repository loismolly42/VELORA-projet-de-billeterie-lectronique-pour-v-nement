<?php

namespace App\Modules\Commercial\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Commercial\Http\Requests\StoreDemandeAccesRequest;
use App\Modules\Commercial\Http\Resources\DemandeAccesResource;
use App\Modules\Commercial\Services\DemandeAccesService;
use Illuminate\Http\JsonResponse;

class DemandeAccesController extends Controller
{
    public function store(
        StoreDemandeAccesRequest $request,
        DemandeAccesService $demandes,
    ): JsonResponse {
        $demande = $demandes->create($request->validated());

        return (new DemandeAccesResource($demande))->response()->setStatusCode(201);
    }
}
