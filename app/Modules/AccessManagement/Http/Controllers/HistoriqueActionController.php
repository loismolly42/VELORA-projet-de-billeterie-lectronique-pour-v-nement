<?php

namespace App\Modules\AccessManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AccessManagement\Http\Requests\IndexHistoriqueActionRequest;
use App\Modules\AccessManagement\Http\Resources\HistoriqueActionResource;
use App\Modules\AccessManagement\Models\HistoriqueAction;
use App\Modules\AccessManagement\Services\HistoriqueActionService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class HistoriqueActionController extends Controller
{
    public function index(
        IndexHistoriqueActionRequest $request,
        HistoriqueActionService $actions,
    ): AnonymousResourceCollection {
        $filters = $request->safe()->only(['module', 'action', 'date_debut', 'date_fin']);
        $perPage = $request->integer('per_page', 15);

        return HistoriqueActionResource::collection(
            $actions->paginate($request->user(), $filters, $perPage),
        );
    }

    public function show(HistoriqueAction $historiqueAction): HistoriqueActionResource
    {
        Gate::authorize('view', $historiqueAction);

        return new HistoriqueActionResource($historiqueAction);
    }
}
