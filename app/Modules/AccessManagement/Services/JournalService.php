<?php

namespace App\Modules\AccessManagement\Services;

use App\Models\User;
use App\Modules\AccessManagement\Models\HistoriqueAction;
use Illuminate\Support\Facades\Auth;
use Throwable;

/**
 * Journal des actions sensibles menées par un administrateur. Les actions des
 * autres utilisateurs (et celles de la console) ne sont pas enregistrées ici.
 */
class JournalService
{
    /**
     * L'auteur est retenu pour la requête : un administrateur qui retire son
     * propre rôle laisse tout de même une trace.
     */
    public function auteur(): ?User
    {
        $user = Auth::user();

        if (! $user instanceof User) {
            return null;
        }

        $cle = 'journal.admin.'.$user->id;

        if (! request()->attributes->has($cle)) {
            request()->attributes->set($cle, $user->hasRole('ADMIN'));
        }

        return request()->attributes->get($cle) ? $user : null;
    }

    /**
     * @param  array<string, mixed>|null  $anciennes
     * @param  array<string, mixed>|null  $nouvelles
     */
    public function enregistrer(
        string $module,
        string $action,
        string $entiteType,
        ?int $entiteId,
        string $description,
        ?array $anciennes = null,
        ?array $nouvelles = null,
    ): void {
        $auteur = $this->auteur();

        if ($auteur === null) {
            return;
        }

        try {
            (new HistoriqueAction)->forceFill([
                'user_id' => $auteur->id,
                'action' => $action,
                'module' => $module,
                'entite_type' => $entiteType,
                'entite_id' => $entiteId,
                'description' => $description,
                'anciennes_valeurs' => $anciennes,
                // L'identité est recopiée : elle survit à la suppression du compte.
                'nouvelles_valeurs' => [...($nouvelles ?? []), 'auteur' => trim($auteur->prenom.' '.$auteur->nom).' <'.$auteur->email.'>'],
                'adresse_ip' => request()->ip(),
                'user_agent' => mb_substr((string) request()->userAgent(), 0, 1000),
            ])->save();
        } catch (Throwable $erreur) {
            report($erreur);
        }
    }
}
