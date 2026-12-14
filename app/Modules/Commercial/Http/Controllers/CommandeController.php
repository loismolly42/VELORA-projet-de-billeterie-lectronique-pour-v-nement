<?php

namespace App\Modules\Commercial\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Commercial\Http\Requests\StoreCommandeRequest;
use App\Modules\Commercial\Http\Requests\UpdateCommandeRequest;
use App\Modules\Commercial\Http\Resources\CommandeResource;
use App\Modules\Commercial\Models\Commande;
use App\Modules\Commercial\Services\CommandeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class CommandeController extends Controller
{
    public function index(Request $request, CommandeService $commandes): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Commande::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return CommandeResource::collection(
            $commandes->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreCommandeRequest $request,
        CommandeService $commandes,
    ): JsonResponse {
        $commande = $commandes->create($request->user(), $request->validated());

        return (new CommandeResource($commande->load(['evenement', 'pack'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Commande $commande): CommandeResource
    {
        Gate::authorize('view', $commande);

        return new CommandeResource($commande->load(['evenement', 'pack']));
    }

    public function update(
        UpdateCommandeRequest $request,
        Commande $commande,
        CommandeService $commandes,
    ): CommandeResource {
        return new CommandeResource($commandes->update($commande, $request->validated()));
    }

    public function destroy(Commande $commande, CommandeService $commandes): Response
    {
        Gate::authorize('delete', $commande);
        $commandes->delete($commande);

        return response()->noContent();
    }
}
