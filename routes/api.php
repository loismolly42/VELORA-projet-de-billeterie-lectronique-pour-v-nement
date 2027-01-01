<?php

use App\Modules\AccessManagement\Http\Controllers\HistoriqueActionController;
use App\Modules\AgentServices\Http\Controllers\AffectationAgentController;
use App\Modules\AgentServices\Http\Controllers\AgentController;
use App\Modules\AgentServices\Http\Controllers\DemandeAgentController;
use App\Modules\AgentServices\Http\Controllers\JournalScanController;
use App\Modules\Commercial\Http\Controllers\CommandeController;
use App\Modules\Commercial\Http\Controllers\DroitsEvenementController;
use App\Modules\Commercial\Http\Controllers\PackController;
use App\Modules\EventManagement\Http\Controllers\EvenementController;
use App\Modules\GuestManagement\Http\Controllers\InviteController;
use App\Modules\Identity\Http\Controllers\AuthController;
use App\Modules\Identity\Http\Controllers\PermissionController;
use App\Modules\Identity\Http\Controllers\RoleController;
use App\Modules\Identity\Http\Controllers\SecuriteController;
use App\Modules\Identity\Http\Controllers\UserController;
use App\Modules\Identity\Http\Resources\UserResource;
use App\Modules\InvitationManagement\Http\Controllers\FichierModeleController;
use App\Modules\InvitationManagement\Http\Controllers\InvitationController;
use App\Modules\InvitationManagement\Http\Controllers\ModeleInvitationController;
use App\Modules\InvitationManagement\Http\Controllers\ModeleVersionController;
use App\Modules\InvitationManagement\Http\Controllers\PublicInvitationController;
use App\Modules\Notifications\Http\Controllers\NotificationController;
use App\Modules\Notifications\Http\Controllers\PreferenceController;
use App\Modules\Organization\Http\Controllers\OrganisationController;
use App\Modules\Payments\Http\Controllers\PaiementController;
use App\Modules\Settings\Http\Controllers\ParametreController;
use App\Modules\Ticketing\Http\Controllers\BilletController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Authentification
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('throttle:5,1');

    Route::post('/login', [AuthController::class, 'login'])
        ->middleware('throttle:10,1');

    // Coordonnées et conditions de vente publiées.
    Route::get('/public/parametres', [ParametreController::class, 'show']);

    // Invité sans compte : accès limité à sa propre invitation par son jeton.
    Route::middleware('throttle:invitation-publique')->prefix('public/invitations/{jeton}')->group(function () {
        Route::get('/', [PublicInvitationController::class, 'show']);
        Route::post('/reponse', [PublicInvitationController::class, 'repondre']);
    });

    // Fichiers des modèles importés, chargés par un cadre isolé.
    Route::get('/public/modeles/{cle}/{chemin}', FichierModeleController::class)
        ->where(['cle' => '[A-Za-z0-9]{40}', 'chemin' => '.+']);

    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/logout', [AuthController::class, 'logout']);

        Route::get('/user', function (Request $request) {
            return new UserResource($request->user()->load('roles'));
        });

        // Sécurité du compte connecté
        Route::put('/mot-de-passe', [SecuriteController::class, 'motDePasse'])
            ->middleware('throttle:5,1');
        Route::get('/sessions', [SecuriteController::class, 'sessions']);
        Route::post('/sessions/deconnecter-autres', [SecuriteController::class, 'deconnecterAutres']);

        // Organisations et événements
        Route::apiResource('/organisations', OrganisationController::class);
        Route::apiResource('/evenements', EvenementController::class);

        // Commercial
        Route::apiResource('/packs', PackController::class);
        Route::apiResource('/commandes', CommandeController::class);
        // Validation manuelle d'un paiement (administrateur).
        Route::post('/commandes/{commande}/valider-paiement', [PaiementController::class, 'valider']);
        // Ce que la commande payée autorise pour un événement.
        Route::get('/evenements/{evenement}/droits', DroitsEvenementController::class);

        // Gestion des invités
        Route::apiResource('/invites', InviteController::class);

        // Modèles et invitations
        // Modèles importés par archive ZIP (administrateur).
        Route::post('/modeles-invitations/import', [ModeleVersionController::class, 'importer']);
        Route::scopeBindings()->prefix('modeles-invitations/{modele_invitation}/versions')->group(function () {
            Route::get('/', [ModeleVersionController::class, 'index']);
            Route::post('/', [ModeleVersionController::class, 'store']);
            Route::post('/{version}/publier', [ModeleVersionController::class, 'publier']);
        });
        Route::apiResource('/modeles-invitations', ModeleInvitationController::class)
            ->parameters(['modeles-invitations' => 'modele_invitation']);

        Route::apiResource('/invitations', InvitationController::class);

        // Billetterie et contrôle d'accès
        Route::post('/billets/{billet}/scan', [BilletController::class, 'scan']);
        Route::apiResource('/billets', BilletController::class);

        // Historique des actions
        Route::get('/historique-actions', [HistoriqueActionController::class, 'index']);
        Route::get('/historique-actions/{historiqueAction}', [HistoriqueActionController::class, 'show']);

        // Gestion des agents
        Route::apiResource('/agents', AgentController::class)
            ->parameters(['agents' => 'agent']);

        // Affectations des utilisateurs aux événements
        Route::apiResource('/affectations-agents', AffectationAgentController::class)
            ->parameters(['affectations-agents' => 'affectation_agent']);

        Route::post(
            '/affectations-agents/{affectation_agent}/valider',
            [AffectationAgentController::class, 'valider']
        );

        Route::post(
            '/affectations-agents/{affectation_agent}/refuser',
            [AffectationAgentController::class, 'refuser']
        );

        Route::post(
            '/affectations-agents/{affectation_agent}/revoquer',
            [AffectationAgentController::class, 'revoquer']
        );

        // Demandes commerciales de services d'agents
        Route::apiResource('/demandes-agents', DemandeAgentController::class)
            ->parameters(['demandes-agents' => 'demande_agent']);

        // Journaux des scans
        Route::apiResource('/journaux-scans', JournalScanController::class)
            ->only(['index', 'show'])
            ->parameters(['journaux-scans' => 'journal_scan']);

        // Paiements
        Route::apiResource('/paiements', PaiementController::class)
            ->only(['index', 'show'])
            ->parameters(['paiements' => 'paiement']);

        // Notifications de l'utilisateur connecté
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::post('/notifications/marquer-lues', [NotificationController::class, 'marquerLues']);
        Route::patch('/notifications/{notification}', [NotificationController::class, 'update'])
            ->whereUuid('notification');
        Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy'])
            ->whereUuid('notification');

        // Administration
        Route::middleware('admin')->group(function () {
            Route::put('/parametres', [ParametreController::class, 'update']);
            Route::get('/parametres/regles', [ParametreController::class, 'regles']);
            Route::get('/notifications/preferences', [PreferenceController::class, 'show']);
            Route::put('/notifications/preferences', [PreferenceController::class, 'update']);
            Route::apiResource('/users', UserController::class);
            Route::apiResource('/roles', RoleController::class);
            Route::apiResource('/permissions', PermissionController::class);
        });
    });
});
