<?php

namespace App\Modules\AgentServices\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\AgentServices\Http\Requests\StoreAffectationAgentRequest;
use App\Modules\AgentServices\Http\Resources\AffectationAgentResource;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\AgentServices\Services\AffectationAgentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class AffectationAgentController extends Controller
{
    public function index(
        Request $request,
        AffectationAgentService $affectations
    ): AnonymousResourceCollection {
        Gate::authorize('viewAny', AffectationAgent::class);

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return AffectationAgentResource::collection(
            $affectations->paginate($request->user(), $perPage)
        );
    }

    public function store(
        StoreAffectationAgentRequest $request,
        AffectationAgentService $affectations
    ): JsonResponse {
        $user = $request->user();
        $attributes = $request->validated();

        if ($user->hasRole('ADMIN')) {
            $affectation = $affectations->createDirect($user, $attributes);
        } elseif ($user->hasRole('ORGANISATEUR')) {
            $affectation = $affectations->createRequest($user, $attributes);
        } else {
            abort(403);
        }

        return (new AffectationAgentResource($affectation))
            ->response()
            ->setStatusCode(201);
    }

    public function show(
        AffectationAgent $affectationAgent
    ): AffectationAgentResource {
        Gate::authorize('view', $affectationAgent);

        return new AffectationAgentResource(
            $affectationAgent->load([
                'agent.user',
                'utilisateur',
                'demandeur',
                'validateur',
                'evenement',
            ])
        );
    }

    public function valider(
        Request $request,
        AffectationAgent $affectationAgent,
        AffectationAgentService $affectations
    ): AffectationAgentResource {
        $affectation = $affectations->approve(
            $request->user(),
            $affectationAgent
        );

        return new AffectationAgentResource($affectation);
    }

    public function refuser(
        Request $request,
        AffectationAgent $affectationAgent,
        AffectationAgentService $affectations
    ): AffectationAgentResource {
        $validated = $request->validate([
            'motif_refus' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        $affectation = $affectations->reject(
            $request->user(),
            $affectationAgent,
            $validated['motif_refus']
        );

        return new AffectationAgentResource($affectation);
    }

    public function revoquer(
        Request $request,
        AffectationAgent $affectationAgent,
        AffectationAgentService $affectations
    ): AffectationAgentResource {
        $affectation = $affectations->revoke(
            $request->user(),
            $affectationAgent
        );

        return new AffectationAgentResource($affectation);
    }

    public function update(): JsonResponse
    {
        return response()->json([
            'message' => 'La modification directe des affectations est interdite. Utilisez les actions dédiées.',
        ], 405);
    }

    public function destroy(): JsonResponse
    {
        return response()->json([
            'message' => 'Une affectation ne peut pas être supprimée afin de conserver son historique.',
        ], 405);
    }
}