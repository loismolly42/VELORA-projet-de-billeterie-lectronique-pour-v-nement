<?php

namespace App\Modules\GuestManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\GuestManagement\Http\Requests\StoreInviteRequest;
use App\Modules\GuestManagement\Http\Requests\UpdateInviteRequest;
use App\Modules\GuestManagement\Http\Resources\InviteResource;
use App\Modules\GuestManagement\Models\Invite;
use App\Modules\GuestManagement\Services\InviteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class InviteController extends Controller
{
    public function index(Request $request, InviteService $invites): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Invite::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return InviteResource::collection(
            $invites->paginate($request->user(), $perPage),
        );
    }

    public function store(StoreInviteRequest $request, InviteService $invites): JsonResponse
    {
        $attributes = $request->validated();
        $event = Evenement::query()->findOrFail($attributes['evenement_id']);
        Gate::authorize('create', [Invite::class, $event]);
        $invite = $invites->create($attributes);

        return (new InviteResource($invite->load('evenement')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Invite $invite): InviteResource
    {
        Gate::authorize('view', $invite);

        return new InviteResource($invite->load('evenement'));
    }

    public function update(
        UpdateInviteRequest $request,
        Invite $invite,
        InviteService $invites,
    ): InviteResource {
        $invite = $invites->update($invite, $request->validated());

        return new InviteResource($invite->load('evenement'));
    }

    public function destroy(Invite $invite, InviteService $invites): Response
    {
        Gate::authorize('delete', $invite);
        $invites->delete($invite);

        return response()->noContent();
    }
}
