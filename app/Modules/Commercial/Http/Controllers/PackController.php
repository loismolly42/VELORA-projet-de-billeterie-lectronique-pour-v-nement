<?php

namespace App\Modules\Commercial\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Commercial\Http\Requests\StorePackRequest;
use App\Modules\Commercial\Http\Requests\UpdatePackRequest;
use App\Modules\Commercial\Http\Resources\PackResource;
use App\Modules\Commercial\Models\Pack;
use App\Modules\Commercial\Services\PackService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class PackController extends Controller
{
    public function index(Request $request, PackService $packs): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Pack::class);
        $perPage = min(max($request->integer('per_page', 15), 1), 100);

        return PackResource::collection($packs->paginate($perPage));
    }

    public function store(StorePackRequest $request, PackService $packs): JsonResponse
    {
        $pack = $packs->create($request->validated());

        return (new PackResource($pack))->response()->setStatusCode(201);
    }

    public function show(Pack $pack): PackResource
    {
        Gate::authorize('view', $pack);

        return new PackResource($pack);
    }

    public function update(
        UpdatePackRequest $request,
        Pack $pack,
        PackService $packs,
    ): PackResource {
        return new PackResource($packs->update($pack, $request->validated()));
    }

    public function destroy(Pack $pack, PackService $packs): Response
    {
        Gate::authorize('delete', $pack);
        $packs->delete($pack);

        return response()->noContent();
    }
}
