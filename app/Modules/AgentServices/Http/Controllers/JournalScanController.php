<?php

namespace App\Modules\AgentServices\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\AgentServices\Http\Requests\IndexJournalScanRequest;
use App\Modules\AgentServices\Http\Resources\JournalScanResource;
use App\Modules\AgentServices\Models\JournalScan;
use App\Modules\AgentServices\Services\JournalScanService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class JournalScanController extends Controller
{
    public function index(
        IndexJournalScanRequest $request,
        JournalScanService $journaux,
    ): AnonymousResourceCollection {
        $filters = $request->safe()->only([
            'evenement_id',
            'resultat',
            'date_debut',
            'date_fin',
        ]);
        $perPage = $request->integer('per_page', 15);

        return JournalScanResource::collection(
            $journaux->paginate($request->user(), $filters, $perPage),
        );
    }

    public function show(JournalScan $journalScan): JournalScanResource
    {
        Gate::authorize('view', $journalScan);

        return new JournalScanResource($journalScan->load(['billet', 'agent', 'evenement']));
    }
}
