<?php

namespace App\Modules\Payments\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Payments\Http\Requests\IndexPaiementRequest;
use App\Modules\Payments\Http\Resources\PaiementResource;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Payments\Services\PaiementService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class PaiementController extends Controller
{
    public function index(
        IndexPaiementRequest $request,
        PaiementService $paiements,
    ): AnonymousResourceCollection {
        $filters = $request->safe()->only(['statut', 'methode', 'date_debut', 'date_fin']);
        $perPage = $request->integer('per_page', 15);

        return PaiementResource::collection(
            $paiements->paginate($request->user(), $filters, $perPage),
        );
    }

    public function show(Paiement $paiement): PaiementResource
    {
        Gate::authorize('view', $paiement);

        return new PaiementResource(
            $paiement->load(['commande.evenement', 'demandeAgent.evenement']),
        );
    }
}
