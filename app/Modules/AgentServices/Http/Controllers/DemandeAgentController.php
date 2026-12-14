<?php

namespace App\Modules\AgentServices\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AgentServices\Http\Requests\StoreDemandeAgentRequest;
use App\Modules\AgentServices\Http\Requests\UpdateDemandeAgentRequest;
use App\Modules\AgentServices\Http\Resources\DemandeAgentResource;
use App\Modules\AgentServices\Models\DemandeAgent;
use App\Modules\AgentServices\Services\DemandeAgentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class DemandeAgentController extends Controller
{
    public function index(Request $request, DemandeAgentService $demandes): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', DemandeAgent::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return DemandeAgentResource::collection(
            $demandes->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreDemandeAgentRequest $request,
        DemandeAgentService $demandes,
    ): JsonResponse {
        Gate::authorize('create', DemandeAgent::class);
        $demande = $demandes->create($request->validated(), $request->user());

        return (new DemandeAgentResource($demande))
            ->response()
            ->setStatusCode(201);
    }

    public function show(DemandeAgent $demandeAgent): DemandeAgentResource
    {
        Gate::authorize('view', $demandeAgent);

        return new DemandeAgentResource($demandeAgent->load(['evenement', 'user']));
    }

    public function update(
        UpdateDemandeAgentRequest $request,
        DemandeAgent $demandeAgent,
        DemandeAgentService $demandes,
    ): DemandeAgentResource {
        return new DemandeAgentResource(
            $demandes->update($demandeAgent, $request->validated()),
        );
    }

    public function destroy(
        DemandeAgent $demandeAgent,
        DemandeAgentService $demandes,
    ): Response {
        Gate::authorize('delete', $demandeAgent);
        $demandes->delete($demandeAgent);

        return response()->noContent();
    }
}
