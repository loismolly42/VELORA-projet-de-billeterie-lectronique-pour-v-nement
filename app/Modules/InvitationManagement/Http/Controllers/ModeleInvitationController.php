<?php

namespace App\Modules\InvitationManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\InvitationManagement\Http\Requests\StoreModeleInvitationRequest;
use App\Modules\InvitationManagement\Http\Requests\UpdateModeleInvitationRequest;
use App\Modules\InvitationManagement\Http\Resources\ModeleInvitationResource;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use App\Modules\InvitationManagement\Services\ModeleInvitationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ModeleInvitationController extends Controller
{
    public function index(Request $request, ModeleInvitationService $modeles): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', ModeleInvitation::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return ModeleInvitationResource::collection($modeles->paginate($request->user(), $perPage));
    }

    public function store(
        StoreModeleInvitationRequest $request,
        ModeleInvitationService $modeles,
    ): JsonResponse {
        $modele = $modeles->create($request->validated());

        return (new ModeleInvitationResource($modele))->response()->setStatusCode(201);
    }

    public function show(ModeleInvitation $modeleInvitation): ModeleInvitationResource
    {
        Gate::authorize('view', $modeleInvitation);

        return new ModeleInvitationResource($modeleInvitation->load(
            request()->user()->hasRole('ADMIN') ? ['versionPubliee', 'derniereVersion'] : ['versionPubliee'],
        ));
    }

    public function update(
        UpdateModeleInvitationRequest $request,
        ModeleInvitation $modeleInvitation,
        ModeleInvitationService $modeles,
    ): ModeleInvitationResource {
        return new ModeleInvitationResource(
            $modeles->update($modeleInvitation, $request->validated()),
        );
    }

    public function destroy(
        ModeleInvitation $modeleInvitation,
        ModeleInvitationService $modeles,
    ): Response {
        Gate::authorize('delete', $modeleInvitation);
        $modeles->delete($modeleInvitation);

        return response()->noContent();
    }
}
