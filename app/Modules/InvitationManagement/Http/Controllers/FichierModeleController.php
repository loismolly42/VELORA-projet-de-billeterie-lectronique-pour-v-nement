<?php

namespace App\Modules\InvitationManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\InvitationManagement\Models\ModeleVersion;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

// Fichiers d'un modèle importé, chargés par le cadre isolé (iframe).
// Sans authentification : la clé aléatoire de la version sert d'accès.
class FichierModeleController extends Controller
{
    /**
     * Le modèle s'exécute sans accès à VELORA ni à Internet : il ne peut charger
     * que ses propres fichiers, et aucune requête réseau (connect-src 'none').
     */
    private const CSP = "sandbox allow-scripts; default-src 'none'; script-src 'self' 'unsafe-inline'; "
        ."style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; "
        ."media-src 'self' data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'";

    public function __invoke(string $cle, string $chemin): StreamedResponse
    {
        $version = ModeleVersion::query()->where('cle', $cle)->firstOrFail();

        // Liste blanche établie à l'import : aucun autre chemin n'est lisible.
        abort_unless(in_array($chemin, $version->manifest['fichiers'], true), 404);

        $extension = strtolower(pathinfo($chemin, PATHINFO_EXTENSION));
        $disque = Storage::disk(config('modeles.disque'));
        abort_unless($disque->exists($version->dossier().'/'.$chemin), 404);

        return $disque->response($version->dossier().'/'.$chemin, basename($chemin), [
            'Content-Type' => config('modeles.types')[$extension],
            'Content-Security-Policy' => self::CSP,
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'no-referrer',
            // Le cadre isolé a une origine opaque : requis pour les polices.
            'Access-Control-Allow-Origin' => '*',
            // Une version ne change jamais.
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }
}
