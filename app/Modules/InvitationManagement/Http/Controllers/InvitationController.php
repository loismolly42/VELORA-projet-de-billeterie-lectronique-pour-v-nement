<?php

namespace App\Modules\InvitationManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\InvitationManagement\Http\Requests\StoreInvitationRequest;
use App\Modules\InvitationManagement\Http\Requests\UpdateInvitationRequest;
use App\Modules\InvitationManagement\Http\Resources\InvitationResource;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\InvitationManagement\Services\InvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class InvitationController extends Controller
{
    public function index(Request $request, InvitationService $invitations): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Invitation::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return InvitationResource::collection(
            $invitations->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreInvitationRequest $request,
        InvitationService $invitations,
    ): JsonResponse {
        $attributes = $request->validated();
        $event = Evenement::query()->findOrFail($attributes['evenement_id']);
        Gate::authorize('create', [Invitation::class, $event]);
        $invitation = $invitations->create($attributes);

        return (new InvitationResource($invitation->load(['evenement', 'modele', 'modeleVersion'])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Invitation $invitation): InvitationResource
    {
        Gate::authorize('view', $invitation);

        return new InvitationResource($invitation->load(['evenement', 'modele', 'modeleVersion']));
    }

    public function update(
        UpdateInvitationRequest $request,
        Invitation $invitation,
        InvitationService $invitations,
    ): InvitationResource {
        $invitation = $invitations->update($invitation, $request->validated());

        return new InvitationResource($invitation->load(['evenement', 'modele', 'modeleVersion']));
    }

    public function destroy(Invitation $invitation, InvitationService $invitations): Response
    {
        Gate::authorize('delete', $invitation);
        $invitations->delete($invitation);

        return response()->noContent();
    }
}
