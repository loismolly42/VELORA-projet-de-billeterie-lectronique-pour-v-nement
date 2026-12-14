<?php

namespace App\Modules\EventManagement\Http\Controllers;

use App\Modules\EventManagement\Http\Requests\StoreEvenementRequest;
use App\Modules\EventManagement\Http\Requests\UpdateEvenementRequest;
use App\Modules\EventManagement\Http\Resources\EvenementResource;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Services\EvenementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class EvenementController
{
    public function index(Request $request, EvenementService $evenements): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Evenement::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return EvenementResource::collection(
            $evenements->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreEvenementRequest $request,
        EvenementService $evenements,
    ): JsonResponse {
        $evenement = $evenements->create($request->validated());

        return (new EvenementResource($evenement->load('organisation')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Evenement $evenement): EvenementResource
    {
        Gate::authorize('view', $evenement);

        return new EvenementResource($evenement->load('organisation'));
    }

    public function update(
        UpdateEvenementRequest $request,
        Evenement $evenement,
        EvenementService $evenements,
    ): EvenementResource {
        $evenement = $evenements->update($evenement, $request->validated());

        return new EvenementResource($evenement->load('organisation'));
    }

    public function destroy(Evenement $evenement, EvenementService $evenements): Response
    {
        Gate::authorize('delete', $evenement);
        $evenements->delete($evenement);

        return response()->noContent();
    }
}
