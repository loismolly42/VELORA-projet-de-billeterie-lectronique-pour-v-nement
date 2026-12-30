<?php

namespace App\Modules\Commercial\Services;

use App\Models\User;
use App\Modules\AccessManagement\Models\HistoriqueAction;
use App\Modules\Commercial\Models\Commande;
use App\Modules\EventManagement\Models\Evenement;
use Closure;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Seul endroit qui dit ce qu'un événement a le droit de faire. Les droits
 * viennent uniquement des commandes payées et se cumulent. L'administrateur
 * peut les dépasser, mais chaque dépassement est journalisé.
 */
class DroitsEvenementService
{
    public const PAYEE = 'PAYEE';

    /** Affectations qui occupent une place d'agent. */
    public const AFFECTATIONS_EN_COURS = ['EN_ATTENTE', 'ACTIF'];

    /**
     * @return array<string, mixed>
     */
    public function droits(int $evenementId): array
    {
        $commandes = $this->commandesPayees($evenementId);
        $quota = (int) $commandes->sum('quota_invitations');
        $agents = (int) $commandes->sum('nb_agents_autorises');
        $personnes = $this->personnesUtilisees($evenementId);
        $agentsUtilises = $this->agentsUtilises($evenementId);
        $packs = $commandes->pluck('pack_id')->filter()->unique()->values();

        return [
            'evenement_id' => $evenementId,
            'commande_payee' => $commandes->isNotEmpty(),
            'quota_personnes' => $quota,
            'personnes_utilisees' => $personnes,
            'personnes_restantes' => max(0, $quota - $personnes),
            'agents_autorises' => $agents,
            'agents_utilises' => $agentsUtilises,
            'agents_restants' => max(0, $agents - $agentsUtilises),
            'pack_ids' => $packs->all(),
            // Modèles réservés que ces packs débloquent, et ceux qui restent fermés.
            'modeles_debloques' => $this->modelesReserves($packs, true),
            'modeles_verrouilles' => $this->modelesReserves($packs, false),
        ];
    }

    /**
     * Sérialise les opérations d'un même événement. Doit être appelé en tout
     * début de transaction, avant de compter quoi que ce soit.
     */
    public function verrouiller(int $evenementId): Evenement
    {
        return Evenement::query()->lockForUpdate()->findOrFail($evenementId);
    }

    /**
     * Applique un changement sur les billets ou les invitations, puis l'annule
     * s'il fait dépasser le quota. Réduire reste toujours possible.
     *
     * @template T
     *
     * @param  Closure(): T  $changement
     * @return T
     */
    public function surveillerQuota(int $evenementId, Closure $changement): mixed
    {
        return DB::transaction(function () use ($evenementId, $changement): mixed {
            $this->verrouiller($evenementId);
            $avant = $this->personnesUtilisees($evenementId);
            $resultat = $changement();
            $apres = $this->personnesUtilisees($evenementId);

            if ($apres > $avant) {
                $admin = $this->administrateur();
                // L'administrateur peut agir sans commande : son quota vaut alors zéro.
                $commandes = $admin
                    ? $this->commandesPayees($evenementId)
                    : $this->exigerCommandePayee($evenementId);
                $quota = (int) $commandes->sum('quota_invitations');

                if ($apres > $quota) {
                    $this->depasser($admin, $evenementId, 'quota', 'DEPASSEMENT_QUOTA', sprintf(
                        'Quota dépassé : il reste %d place(s) sur %d, et cette opération en demande %d.',
                        max(0, $quota - $avant), $quota, $apres - $avant,
                    ), ['quota_personnes' => $quota, 'personnes_avant' => $avant, 'personnes_apres' => $apres]);
                }
            }

            return $resultat;
        }, 3);
    }

    /**
     * @return Collection<int, Commande>
     */
    public function exigerCommandePayee(int $evenementId): Collection
    {
        $commandes = $this->commandesPayees($evenementId);

        if ($commandes->isEmpty()) {
            $this->depasser($this->administrateur(), $evenementId, 'commande', 'ACTION_SANS_COMMANDE_PAYEE',
                'Aucune commande payée pour cet événement. Choisissez un pack et faites valider le paiement.');
        }

        return $commandes;
    }

    /**
     * À appeler sous verrou, avant d'ajouter un agent.
     *
     * @param  array<int, string>  $statuts  affectations déjà comptées
     */
    public function exigerPlaceAgent(int $evenementId, array $statuts = self::AFFECTATIONS_EN_COURS): void
    {
        $admin = $this->administrateur();
        $commandes = $admin
            ? $this->commandesPayees($evenementId)
            : $this->exigerCommandePayee($evenementId);
        $autorises = (int) $commandes->sum('nb_agents_autorises');
        $utilises = $this->agentsUtilises($evenementId, $statuts);

        if ($utilises >= $autorises) {
            $this->depasser($admin, $evenementId, 'agents', 'DEPASSEMENT_AGENTS',
                sprintf('La limite de %d agent(s) de votre pack est atteinte.', $autorises),
                ['agents_autorises' => $autorises, 'agents_avant' => $utilises, 'agents_apres' => $utilises + 1]);
        }
    }

    /** Un modèle réservé n'est utilisable qu'avec l'un de ses packs, payé. */
    public function exigerModele(int $evenementId, ?int $modeleId): void
    {
        if ($modeleId === null) {
            return;
        }

        $packs = DB::table('modele_pack')->where('modele_id', $modeleId)->pluck('pack_id');

        if ($packs->isEmpty()) {
            return;
        }

        if ($this->commandesPayees($evenementId)->pluck('pack_id')->intersect($packs)->isEmpty()) {
            $this->depasser($this->administrateur(), $evenementId, 'modele', 'MODELE_HORS_PACK',
                'Ce modèle est réservé à un pack que cet événement n’a pas.',
                ['modele_id' => $modeleId, 'packs_requis' => $packs->all()]);
        }
    }

    public function personnesUtilisees(int $evenementId): int
    {
        return DB::table('billets')
            ->join('invitations', 'invitations.id', '=', 'billets.invitation_id')
            ->where('invitations.evenement_id', $evenementId)
            ->where('billets.statut', '!=', 'ANNULE')
            ->get(['invitations.type_invitation', 'invitations.personnalisation', 'billets.type_billet'])
            ->sum(fn (object $billet): int => Personnes::compter(
                $billet->type_invitation,
                json_decode((string) $billet->personnalisation, true) ?: null,
                $billet->type_billet,
            ));
    }

    /**
     * @param  array<int, string>  $statuts
     */
    private function agentsUtilises(int $evenementId, array $statuts = self::AFFECTATIONS_EN_COURS): int
    {
        return DB::table('affectations_agents')
            ->where('evenement_id', $evenementId)
            ->whereIn('statut', $statuts)
            ->count();
    }

    /**
     * @return Collection<int, Commande>
     */
    private function commandesPayees(int $evenementId): Collection
    {
        return Commande::query()
            ->where('evenement_id', $evenementId)
            ->where('statut', self::PAYEE)
            ->get(['id', 'pack_id', 'quota_invitations', 'nb_agents_autorises']);
    }

    /**
     * @param  Collection<int, int>  $packs
     * @return array<int, int>
     */
    private function modelesReserves(Collection $packs, bool $debloques): array
    {
        $ouverts = DB::table('modele_pack')->whereIn('pack_id', $packs)->distinct()->pluck('modele_id');

        if ($debloques) {
            return $ouverts->values()->all();
        }

        return DB::table('modele_pack')->whereNotIn('modele_id', $ouverts)->distinct()->pluck('modele_id')->all();
    }

    private function administrateur(): ?User
    {
        $user = Auth::user();

        return $user instanceof User && $user->hasRole('ADMIN') ? $user : null;
    }

    /**
     * Refuse la limite dépassée, sauf à un administrateur : son intervention est
     * alors journalisée dans la même transaction que l'opération.
     *
     * @param  array<string, mixed>  $valeurs
     */
    private function depasser(?User $admin, int $evenementId, string $champ, string $action, string $message, array $valeurs = []): void
    {
        if ($admin === null) {
            throw ValidationException::withMessages([$champ => [$message]]);
        }

        (new HistoriqueAction)->forceFill([
            'user_id' => $admin->id,
            'action' => $action,
            'module' => 'DROITS',
            'entite_type' => 'evenement',
            'entite_id' => $evenementId,
            'description' => 'Intervention administrateur au-delà des droits : '.$message,
            'nouvelles_valeurs' => $valeurs ?: null,
            'adresse_ip' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'created_at' => now(),
        ])->save();
    }
}
