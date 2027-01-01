<?php

namespace App\Modules\Notifications\Services;

use App\Models\User;
use App\Modules\AgentServices\Models\DemandeAgent;
use App\Modules\Commercial\Models\Commande;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Notifications\Notifications\Alerte;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Ticketing\Models\Billet;
use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Throwable;

/**
 * Produit les alertes des administrateurs. Elles partent après la validation
 * de la transaction, et leur échec n'annule jamais l'action d'origine.
 */
class AlerteService
{
    public const CATEGORIES = ['UTILISATEURS', 'COMMERCIAL', 'EVENEMENTS', 'INVITATIONS'];

    public const PRIORITES = ['CRITIQUE', 'IMPORTANTE', 'NORMALE'];

    public function compteCree(User $user): void
    {
        $this->envoyer(fn (): array => [
            'code' => 'COMPTE_CREE',
            'categorie' => 'UTILISATEURS',
            'priorite' => 'NORMALE',
            'titre' => 'Nouveau compte créé',
            'message' => "Inscription d'un nouveau compte : {$this->nom($user)}.",
            'entite' => $this->nom($user),
            'entite_type' => 'utilisateur',
            'entite_id' => $user->id,
        ]);
    }

    public function commandeEnAttente(Commande $commande): void
    {
        $this->envoyer(fn (): array => [
            'code' => 'COMMANDE_EN_ATTENTE',
            'categorie' => 'COMMERCIAL',
            'priorite' => 'IMPORTANTE',
            'titre' => 'Commande à valider',
            'message' => "La commande {$commande->reference} attend la validation de son paiement.",
            'entite' => trim($commande->pack?->nom.' • '.$commande->evenement?->nom, ' •'),
            'reference' => $commande->reference,
            'entite_type' => 'commande',
            'entite_id' => $commande->id,
        ]);
    }

    public function paiementConfirme(Paiement $paiement): void
    {
        $this->envoyer(function () use ($paiement): array {
            $commande = $paiement->commande_id ? Commande::query()->with(['pack', 'evenement'])->find($paiement->commande_id) : null;
            $montant = number_format((float) $paiement->montant, 0, ',', ' ').' '.($paiement->devise ?: 'XAF');

            return [
                'code' => 'PAIEMENT_CONFIRME',
                'categorie' => 'COMMERCIAL',
                'priorite' => 'NORMALE',
                'titre' => 'Paiement confirmé',
                'message' => "Règlement de {$montant} enregistré.",
                'entite' => trim($commande?->pack?->nom.' • '.$commande?->evenement?->nom, ' •'),
                'montant' => $montant,
                'entite_type' => 'commande',
                'entite_id' => $paiement->commande_id,
            ];
        });
    }

    public function demandeAgents(DemandeAgent $demande): void
    {
        $this->envoyer(fn (): array => [
            'code' => 'DEMANDE_AGENTS',
            'categorie' => 'COMMERCIAL',
            'priorite' => 'IMPORTANTE',
            'titre' => "Nouvelle demande d'agents",
            'message' => "{$demande->nombre_agents} agent(s) demandé(s).",
            'entite' => (string) $demande->evenement?->nom,
            'nombre' => $demande->nombre_agents,
            'entite_type' => 'demande_agent',
            'entite_id' => $demande->id,
        ]);
    }

    public function evenementAnnule(Evenement $evenement): void
    {
        $this->envoyer(fn (): array => [
            'code' => 'EVENEMENT_ANNULE',
            'categorie' => 'EVENEMENTS',
            'priorite' => 'IMPORTANTE',
            'titre' => 'Événement annulé',
            'message' => "L'événement « {$evenement->nom} » a été annulé.",
            'entite' => $evenement->nom,
            'entite_type' => 'evenement',
            'entite_id' => $evenement->id,
        ]);
    }

    /** Une alerte par billet toutes les dix minutes, même si on insiste à l'entrée. */
    public function billetDejaUtilise(Billet $billet): void
    {
        $this->envoyer(function () use ($billet): ?array {
            if (! Cache::add("alerte:billet-deja-utilise:{$billet->id}", true, now()->addMinutes(10))) {
                return null;
            }

            $evenement = $billet->invitation?->evenement;
            $code = mb_strtoupper(mb_substr((string) $billet->code_unique, 0, 8));

            return [
                'code' => 'BILLET_DEJA_UTILISE',
                'categorie' => 'INVITATIONS',
                'priorite' => 'CRITIQUE',
                'titre' => 'Billet déjà utilisé présenté à nouveau',
                'message' => "Nouvelle tentative d'entrée avec le billet {$code}.",
                'entite' => trim($code.' • '.$evenement?->nom, ' •'),
                'reference' => $code,
                'entite_type' => 'evenement',
                'entite_id' => $evenement?->id,
            ];
        });
    }

    /**
     * @param  Closure(): (array<string, mixed>|null)  $donnees
     */
    private function envoyer(Closure $donnees): void
    {
        DB::afterCommit(function () use ($donnees): void {
            try {
                $alerte = $donnees();

                if ($alerte === null) {
                    return;
                }

                $admins = User::query()
                    ->where('statut', 'ACTIF')
                    ->whereHas('roles', fn ($roles) => $roles->where('code', 'ADMIN')->where('statut', 'ACTIF'))
                    ->get();

                // Une alerte critique ne peut pas être coupée.
                if ($alerte['priorite'] !== 'CRITIQUE') {
                    $admins = $admins->except(PreferenceService::ontCoupe($alerte['categorie']));
                }

                Notification::send($admins, new Alerte($alerte));
            } catch (Throwable $erreur) {
                report($erreur);
            }
        });
    }

    private function nom(User $user): string
    {
        return trim($user->prenom.' '.$user->nom);
    }
}
