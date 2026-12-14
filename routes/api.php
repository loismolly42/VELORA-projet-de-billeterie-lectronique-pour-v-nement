<?php

use App\Modules\AccessManagement\Http\Controllers\HistoriqueActionController;
use App\Modules\AgentServices\Http\Controllers\AffectationAgentController;
use App\Modules\AgentServices\Http\Controllers\AgentController;
use App\Modules\AgentServices\Http\Controllers\DemandeAgentController;
use App\Modules\AgentServices\Http\Controllers\JournalScanController;
use App\Modules\Commercial\Http\Controllers\CommandeController;
use App\Modules\Commercial\Http\Controllers\PackController;
use App\Modules\EventManagement\Http\Controllers\EvenementController;
use App\Modules\GuestManagement\Http\Controllers\InviteController;
use App\Modules\Identity\Http\Controllers\AuthController;
use App\Modules\Identity\Http\Controllers\PermissionController;
use App\Modules\Identity\Http\Controllers\RoleController;
use App\Modules\Identity\Http\Controllers\UserController;
use App\Modules\Identity\Http\Resources\UserResource;
use App\Modules\InvitationManagement\Http\Controllers\InvitationController;
use App\Modules\InvitationManagement\Http\Controllers\ModeleInvitationController;
use App\Modules\Organization\Http\Controllers\OrganisationController;
use App\Modules\Payments\Http\Controllers\PaiementController;
use App\Modules\Ticketing\Http\Controllers\BilletController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/user', function (Request $request) {
            return new UserResource($request->user()->load('roles'));
        });

        Route::apiResource('/organisations', OrganisationController::class);
        Route::apiResource('/evenements', EvenementController::class);
        Route::apiResource('/packs', PackController::class);
        Route::apiResource('/commandes', CommandeController::class);
        Route::apiResource('/invites', InviteController::class);
        Route::apiResource('/modeles-invitations', ModeleInvitationController::class)
            ->parameters(['modeles-invitations' => 'modele_invitation']);
        Route::apiResource('/invitations', InvitationController::class);
        Route::post('/billets/{billet}/scan', [BilletController::class, 'scan']);
        Route::apiResource('/billets', BilletController::class);
        Route::get('/historique-actions', [HistoriqueActionController::class, 'index']);
        Route::get('/historique-actions/{historiqueAction}', [HistoriqueActionController::class, 'show']);
        Route::apiResource('/agents', AgentController::class)
            ->parameters(['agents' => 'agent']);
        Route::apiResource('/affectations-agents', AffectationAgentController::class)
            ->parameters(['affectations-agents' => 'affectation_agent']);
        Route::apiResource('/demandes-agents', DemandeAgentController::class)
            ->parameters(['demandes-agents' => 'demande_agent']);
        Route::apiResource('/journaux-scans', JournalScanController::class)
            ->only(['index', 'show'])
            ->parameters(['journaux-scans' => 'journal_scan']);
        Route::apiResource('/paiements', PaiementController::class)
            ->only(['index', 'show'])
            ->parameters(['paiements' => 'paiement']);

        Route::middleware('admin')->group(function () {
            Route::apiResource('/users', UserController::class);
            Route::apiResource('/roles', RoleController::class);
            Route::apiResource('/permissions', PermissionController::class);
        });
    });
});
