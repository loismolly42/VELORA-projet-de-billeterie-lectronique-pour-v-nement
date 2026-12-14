<?php

namespace App\Modules\AgentServices\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AgentServices\Http\Requests\StoreAffectationAgentRequest;
use App\Modules\AgentServices\Http\Requests\UpdateAffectationAgentRequest;
use App\Modules\AgentServices\Http\Resources\AffectationAgentResource;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\AgentServices\Services\AffectationAgentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class AffectationAgentController extends Controller
{
    public function index(Request $request, AffectationAgentService $affectations): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', AffectationAgent::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return AffectationAgentResource::collection(
            $affectations->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreAffectationAgentRequest $request,
        AffectationAgentService $affectations,
    ): JsonResponse {
        return (new AffectationAgentResource($affectations->create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function show(AffectationAgent $affectationAgent): AffectationAgentResource
    {
        Gate::authorize('view', $affectationAgent);

        return new AffectationAgentResource(
            $affectationAgent->load(['agent.user', 'evenement']),
        );
    }

    public function update(
        UpdateAffectationAgentRequest $request,
        AffectationAgent $affectationAgent,
        AffectationAgentService $affectations,
    ): AffectationAgentResource {
        return new AffectationAgentResource(
            $affectations->update($affectationAgent, $request->validated()),
        );
    }

    public function destroy(
        AffectationAgent $affectationAgent,
        AffectationAgentService $affectations,
    ): Response {
        Gate::authorize('delete', $affectationAgent);
        $affectations->delete($affectationAgent);

        return response()->noContent();
    }
}
