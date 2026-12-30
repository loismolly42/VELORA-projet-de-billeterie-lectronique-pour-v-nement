<?php

namespace App\Modules\Payments\Services;

use App\Models\User;
use App\Modules\Commercial\Models\Commande;
use App\Modules\Commercial\Services\DroitsEvenementService;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PaiementService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    /**
     * Point unique de confirmation d'un paiement : aujourd'hui appelé par
     * l'administrateur, demain par les retours MTN MoMo et Orange Money.
     * Le montant vient toujours de la commande, jamais de l'appelant.
     *
     * @param  array<string, mixed>|null  $donneesPrestataire
     */
    public function confirmer(Commande $commande, string $methode, ?string $reference = null, ?array $donneesPrestataire = null): Paiement
    {
        return DB::transaction(function () use ($commande, $methode, $reference, $donneesPrestataire): Paiement {
            $commande = Commande::query()->lockForUpdate()->findOrFail($commande->id);

            // Une confirmation reçue deux fois ne crée pas un second paiement.
            abort_if($commande->statut === DroitsEvenementService::PAYEE, 409, 'Cette commande est déjà payée.');
            abort_if($commande->statut !== 'EN_ATTENTE', 409, 'Seule une commande en attente peut être payée.');

            // Une commande annulée puis rouverte garde son premier paiement.
            abort_if(
                Paiement::query()->where('commande_id', $commande->id)->where('statut', 'PAYE')->exists(),
                409, 'Un paiement est déjà enregistré pour cette commande.',
            );

            $paiement = (new Paiement)->forceFill([
                'commande_id' => $commande->id,
                'utilisateur_id' => $commande->utilisateur_id,
                'montant' => $commande->montant,
                'devise' => $commande->devise,
                'methode' => $methode,
                'reference_transaction' => $reference,
                'statut' => 'PAYE',
                'date_paiement' => now(),
                'donnees_prestataire' => $donneesPrestataire,
            ]);
            $paiement->save();
            $commande->update(['statut' => DroitsEvenementService::PAYEE]);

            return $paiement->refresh();
        }, 3);
    }

    /**
     * @param  array{statut?: string, methode?: string, date_debut?: string, date_fin?: string}  $filters
     */
    public function paginate(User $user, array $filters, int $perPage): LengthAwarePaginator
    {
        $query = Paiement::query()
            ->with(['commande.evenement', 'demandeAgent.evenement'])
            ->latest();

        if (! $user->hasRole('ADMIN')) {
            $query->where('utilisateur_id', $user->id)
                ->where(function ($payments) use ($user): void {
                    $payments
                        ->whereHas(
                            'commande.evenement',
                            fn ($events) => $this->eventAccess->scopeEvents($events, $user),
                        )
                        ->orWhereHas(
                            'demandeAgent.evenement',
                            fn ($events) => $this->eventAccess->scopeEvents($events, $user),
                        );
                });
        }

        return $query
            ->when(
                $filters['statut'] ?? null,
                fn ($query, string $status) => $query->where('statut', $status),
            )
            ->when(
                $filters['methode'] ?? null,
                fn ($query, string $method) => $query->where('methode', $method),
            )
            ->when(
                $filters['date_debut'] ?? null,
                fn ($query, string $date) => $query->whereDate('created_at', '>=', $date),
            )
            ->when(
                $filters['date_fin'] ?? null,
                fn ($query, string $date) => $query->whereDate('created_at', '<=', $date),
            )
            ->paginate($perPage);
    }
}
