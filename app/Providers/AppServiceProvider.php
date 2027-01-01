<?php

namespace App\Providers;

use App\Models\User;
use App\Modules\AccessManagement\Models\HistoriqueAction;
use App\Modules\AccessManagement\Policies\HistoriqueActionPolicy;
use App\Modules\AccessManagement\Services\ActionsSensibles;
use App\Modules\AgentServices\Models\AffectationAgent;
use App\Modules\AgentServices\Models\Agent;
use App\Modules\AgentServices\Models\DemandeAgent;
use App\Modules\AgentServices\Models\JournalScan;
use App\Modules\AgentServices\Policies\AffectationAgentPolicy;
use App\Modules\AgentServices\Policies\AgentPolicy;
use App\Modules\AgentServices\Policies\DemandeAgentPolicy;
use App\Modules\AgentServices\Policies\JournalScanPolicy;
use App\Modules\Commercial\Models\Commande;
use App\Modules\Commercial\Models\Pack;
use App\Modules\Commercial\Policies\CommandePolicy;
use App\Modules\Commercial\Policies\PackPolicy;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\EventManagement\Policies\EvenementPolicy;
use App\Modules\GuestManagement\Models\Invite;
use App\Modules\GuestManagement\Policies\InvitePolicy;
use App\Modules\InvitationManagement\Models\Invitation;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use App\Modules\InvitationManagement\Policies\InvitationPolicy;
use App\Modules\InvitationManagement\Policies\ModeleInvitationPolicy;
use App\Modules\Notifications\Services\AlerteService;
use App\Modules\Organization\Models\Organisation;
use App\Modules\Organization\Policies\OrganisationPolicy;
use App\Modules\Payments\Models\Paiement;
use App\Modules\Payments\Policies\PaiementPolicy;
use App\Modules\Ticketing\Models\Billet;
use App\Modules\Ticketing\Policies\BilletPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Limite par lien et non par adresse IP : le serveur Next.js relaie tous les invités.
        RateLimiter::for('invitation-publique', fn (Request $request) => Limit::perMinute(30)
            ->by((string) $request->route('jeton')));

        Gate::policy(HistoriqueAction::class, HistoriqueActionPolicy::class);
        Gate::policy(Agent::class, AgentPolicy::class);
        Gate::policy(AffectationAgent::class, AffectationAgentPolicy::class);
        Gate::policy(DemandeAgent::class, DemandeAgentPolicy::class);
        Gate::policy(JournalScan::class, JournalScanPolicy::class);
        Gate::policy(Paiement::class, PaiementPolicy::class);
        Gate::policy(Organisation::class, OrganisationPolicy::class);
        Gate::policy(Evenement::class, EvenementPolicy::class);
        Gate::policy(Pack::class, PackPolicy::class);
        Gate::policy(Commande::class, CommandePolicy::class);
        Gate::policy(Invite::class, InvitePolicy::class);
        Gate::policy(ModeleInvitation::class, ModeleInvitationPolicy::class);
        Gate::policy(Invitation::class, InvitationPolicy::class);
        Gate::policy(Billet::class, BilletPolicy::class);

        $this->alertes();
        ActionsSensibles::observer();
    }

    /** Événements métier qui produisent une notification pour les administrateurs. */
    private function alertes(): void
    {
        $alertes = fn (): AlerteService => app(AlerteService::class);

        User::created(fn (User $user) => $alertes()->compteCree($user));
        DemandeAgent::created(fn (DemandeAgent $demande) => $alertes()->demandeAgents($demande));
        Commande::created(function (Commande $commande) use ($alertes): void {
            if ($commande->statut === 'EN_ATTENTE') {
                $alertes()->commandeEnAttente($commande);
            }
        });
        Paiement::created(function (Paiement $paiement) use ($alertes): void {
            if ($paiement->statut === 'PAYE') {
                $alertes()->paiementConfirme($paiement);
            }
        });
        Evenement::updated(function (Evenement $evenement) use ($alertes): void {
            if ($evenement->wasChanged('statut')
                && Evenement::statutAnnule($evenement->statut)
                && ! Evenement::statutAnnule($evenement->getRawOriginal('statut'))) {
                $alertes()->evenementAnnule($evenement);
            }
        });
    }
}
