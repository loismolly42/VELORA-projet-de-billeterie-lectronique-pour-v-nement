<?php

namespace App\Modules\Commercial\Services;

use App\Modules\Commercial\Models\DemandeAcces;
use Illuminate\Support\Facades\DB;

class DemandeAccesService
{
    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): DemandeAcces
    {
        return DB::transaction(function () use ($attributes): DemandeAcces {
            $demande = DemandeAcces::query()->create([
                ...$attributes,
                'services' => $attributes['services'] ?? [],
                'budget_estimatif' => $attributes['budget_estimatif'] ?? 'NON_PRECISE',
                'langue' => $attributes['langue'] ?? 'fr',
                'statut' => DemandeAcces::STATUT_NOUVELLE,
            ]);

            // La référence s'appuie sur l'identifiant : unique sans risque de collision.
            $demande->update([
                'reference' => sprintf('VLR-%s-%04d', now()->format('Y'), $demande->id),
            ]);

            // TODO : notifier l'équipe commerciale (e-mail / WhatsApp) lorsque le canal sera défini.

            return $demande->refresh();
        });
    }
}
