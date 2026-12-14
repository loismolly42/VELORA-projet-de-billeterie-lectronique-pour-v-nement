<?php

namespace App\Modules\AgentServices\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AgentServices\Http\Requests\StoreAgentRequest;
use App\Modules\AgentServices\Http\Requests\UpdateAgentRequest;
use App\Modules\AgentServices\Http\Resources\AgentResource;
use App\Modules\AgentServices\Models\Agent;
use App\Modules\AgentServices\Services\AgentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class AgentController extends Controller
{
    public function index(Request $request, AgentService $agents): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Agent::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return AgentResource::collection($agents->paginate($request->user(), $perPage));
    }

    public function store(StoreAgentRequest $request, AgentService $agents): JsonResponse
    {
        return (new AgentResource($agents->create($request->validated())))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Agent $agent): AgentResource
    {
        Gate::authorize('view', $agent);

        return new AgentResource($agent->load('user'));
    }

    public function update(
        UpdateAgentRequest $request,
        Agent $agent,
        AgentService $agents,
    ): AgentResource {
        return new AgentResource($agents->update($agent, $request->validated()));
    }

    public function destroy(Agent $agent, AgentService $agents): Response
    {
        Gate::authorize('delete', $agent);
        $agents->delete($agent);

        return response()->noContent();
    }
}
