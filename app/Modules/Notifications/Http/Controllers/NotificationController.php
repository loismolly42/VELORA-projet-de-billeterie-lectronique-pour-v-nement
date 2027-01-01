<?php

namespace App\Modules\Notifications\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Notifications\Http\Requests\IndexNotificationRequest;
use App\Modules\Notifications\Http\Resources\NotificationResource;
use App\Modules\Notifications\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class NotificationController extends Controller
{
    public function index(IndexNotificationRequest $request, NotificationService $notifications): AnonymousResourceCollection
    {
        $filtres = $request->validated();

        return NotificationResource::collection(
            $notifications->paginate($request->user(), $filtres, (int) ($filtres['per_page'] ?? 15)),
        )->additional([
            'compteurs' => $notifications->compteurs($request->user(), $filtres['debut_jour'] ?? null),
        ]);
    }

    /** Marquer comme lue ou non lue. */
    public function update(Request $request, string $notification, NotificationService $notifications): NotificationResource
    {
        $lue = $request->validate(['lue' => ['required', 'boolean']])['lue'];
        $modele = $notifications->trouver($request->user(), $notification);
        (bool) $lue ? $modele->markAsRead() : $modele->markAsUnread();

        return new NotificationResource($modele);
    }

    /** Toutes, ou seulement celles dont les identifiants sont transmis. */
    public function marquerLues(Request $request, NotificationService $notifications): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['sometimes', 'array', 'min:1', 'max:100'],
            'ids.*' => ['uuid'],
        ])['ids'] ?? null;

        return response()->json(['data' => ['marquees' => $notifications->marquerLues($request->user(), $ids)]]);
    }

    public function destroy(Request $request, string $notification, NotificationService $notifications): JsonResponse
    {
        $notifications->trouver($request->user(), $notification)->delete();

        return response()->json(status: 204);
    }
}
