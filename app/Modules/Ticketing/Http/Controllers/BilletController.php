<?php

namespace App\Modules\Ticketing\Http\Controllers;

use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\Ticketing\Http\Requests\ScanBilletRequest;
use App\Modules\Ticketing\Http\Requests\StoreBilletRequest;
use App\Modules\Ticketing\Http\Requests\UpdateBilletRequest;
use App\Modules\Ticketing\Http\Resources\BilletResource;
use App\Modules\Ticketing\Models\Billet;
use App\Modules\Ticketing\Services\BilletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class BilletController
{
    public function index(Request $request, BilletService $billets): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Billet::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return BilletResource::collection(
            $billets->paginate($request->user(), $perPage),
        );
    }

    public function store(StoreBilletRequest $request, BilletService $billets): JsonResponse
    {
        $attributes = $request->validated();
        $invitation = Invitation::query()
            ->with('evenement')
            ->findOrFail($attributes['invitation_id']);
        Gate::authorize('create', [Billet::class, $invitation]);
        $ticket = $billets->create($attributes);

        return (new BilletResource($ticket->load('invitation')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Billet $billet): BilletResource
    {
        Gate::authorize('view', $billet);

        return new BilletResource($billet->load('invitation'));
    }

    public function update(
        UpdateBilletRequest $request,
        Billet $billet,
        BilletService $billets,
    ): BilletResource {
        return new BilletResource($billets->update($billet, $request->validated()));
    }

    public function destroy(Billet $billet, BilletService $billets): Response
    {
        Gate::authorize('delete', $billet);
        $billets->delete($billet);

        return response()->noContent();
    }

    public function scan(
        ScanBilletRequest $request,
        Billet $billet,
        BilletService $billets,
    ): JsonResponse {
        $result = $billets->scan($billet, $request->user(), $request->validated());

        return response()->json([
            'resultat' => $result['resultat'],
            'date_heure_scan' => $result['date_heure_scan'],
            'billet' => new BilletResource($result['billet']),
        ]);
    }
}
