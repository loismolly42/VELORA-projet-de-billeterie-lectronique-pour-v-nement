<?php

namespace App\Modules\Organization\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Organization\Http\Requests\StoreOrganisationRequest;
use App\Modules\Organization\Http\Requests\UpdateOrganisationRequest;
use App\Modules\Organization\Http\Resources\OrganisationResource;
use App\Modules\Organization\Models\Organisation;
use App\Modules\Organization\Services\OrganisationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class OrganisationController extends Controller
{
    public function index(Request $request, OrganisationService $organisations): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Organisation::class);

        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return OrganisationResource::collection(
            $organisations->paginate($request->user(), $perPage),
        );
    }

    public function store(
        StoreOrganisationRequest $request,
        OrganisationService $organisations,
    ): JsonResponse {
        $organisation = $organisations->create($request->user(), $request->validated());

        return (new OrganisationResource($organisation->load('responsable')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Organisation $organisation): OrganisationResource
    {
        Gate::authorize('view', $organisation);

        return new OrganisationResource($organisation->load('responsable'));
    }

    public function update(
        UpdateOrganisationRequest $request,
        Organisation $organisation,
        OrganisationService $organisations,
    ): OrganisationResource {
        $organisation = $organisations->update($organisation, $request->validated());

        return new OrganisationResource($organisation->load('responsable'));
    }

    public function destroy(Organisation $organisation, OrganisationService $organisations): Response
    {
        Gate::authorize('delete', $organisation);
        $organisations->delete($organisation);

        return response()->noContent();
    }
}
