<?php

namespace App\Modules\InvitationManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\InvitationManagement\Http\Requests\ImportModeleRequest;
use App\Modules\InvitationManagement\Http\Resources\ModeleInvitationResource;
use App\Modules\InvitationManagement\Http\Resources\ModeleVersionResource;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use App\Modules\InvitationManagement\Models\ModeleVersion;
use App\Modules\InvitationManagement\Services\ModeleVersionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class ModeleVersionController extends Controller
{
    public function importer(ImportModeleRequest $request, ModeleVersionService $versions): JsonResponse
    {
        $modele = $versions->importer($request->file('archive')->getRealPath());

        return (new ModeleInvitationResource($modele->load(['versionPubliee', 'derniereVersion'])))
            ->response()
            ->setStatusCode(201);
    }

    public function index(ModeleInvitation $modeleInvitation): AnonymousResourceCollection
    {
        Gate::authorize('update', $modeleInvitation);

        return ModeleVersionResource::collection($modeleInvitation->versions()->latest('numero')->get());
    }

    public function store(
        ImportModeleRequest $request,
        ModeleInvitation $modeleInvitation,
        ModeleVersionService $versions,
    ): JsonResponse {
        Gate::authorize('update', $modeleInvitation);
        $version = $versions->ajouter($modeleInvitation, $request->file('archive')->getRealPath());

        return (new ModeleVersionResource($version))->response()->setStatusCode(201);
    }

    public function publier(
        ModeleInvitation $modeleInvitation,
        ModeleVersion $version,
        ModeleVersionService $versions,
    ): ModeleInvitationResource {
        Gate::authorize('update', $modeleInvitation);
        $modele = $versions->publier($modeleInvitation, $version);

        return new ModeleInvitationResource($modele->load(['versionPubliee', 'derniereVersion']));
    }
}
