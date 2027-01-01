<?php

namespace App\Modules\AccessManagement\Services;

use App\Models\User;
use App\Modules\Commercial\Models\Commande;
use App\Modules\Commercial\Models\Pack;
use App\Modules\EventManagement\Models\Evenement;
use App\Modules\Identity\Models\Permission;
use App\Modules\Identity\Models\Role;
use App\Modules\InvitationManagement\Models\ModeleInvitation;
use App\Modules\InvitationManagement\Models\ModeleVersion;
use App\Modules\Payments\Models\Paiement;
use Illuminate\Database\Eloquent\Model;

/** Relie les événements des modèles au journal d'activité. */
class ActionsSensibles
{
    /** Champs recopiés dans le journal. Jamais de mot de passe ni de jeton. */
    private const CHAMPS = [
        User::class => ['nom', 'prenom', 'email', 'telephone', 'statut'],
        Role::class => ['code', 'nom', 'description', 'statut'],
        Permission::class => ['code', 'nom', 'module', 'description'],
        Pack::class => ['nom', 'description', 'prix', 'devise', 'quota_invitations', 'nb_agents_autorises', 'statut'],
        Commande::class => ['reference', 'statut', 'montant', 'devise', 'quota_invitations', 'nb_agents_autorises', 'pack_id', 'evenement_id', 'utilisateur_id'],
        ModeleInvitation::class => ['nom', 'description', 'statut', 'version_publiee_id'],
    ];

    public static function observer(): void
    {
        $journal = fn (): JournalService => app(JournalService::class);

        foreach (array_keys(self::CHAMPS) as $classe) {
            $classe::created(fn (Model $modele) => self::creation($journal(), $modele));
            $classe::updated(fn (Model $modele) => self::modification($journal(), $modele));
            $classe::deleted(fn (Model $modele) => self::suppression($journal(), $modele));
        }

        Paiement::created(fn (Paiement $paiement) => $journal()->enregistrer(
            'COMMERCIAL', 'PAIEMENT_VALIDE', 'commande', $paiement->commande_id,
            'Paiement de '.number_format((float) $paiement->montant, 0, ',', ' ').' '.$paiement->devise
                .' validé'.($paiement->commande_id ? ' pour la commande '.Commande::query()->find($paiement->commande_id)?->reference : ''),
            null,
            ['montant' => $paiement->montant, 'devise' => $paiement->devise, 'methode' => $paiement->methode, 'reference_transaction' => $paiement->reference_transaction],
        ));

        ModeleVersion::created(function (ModeleVersion $version) use ($journal): void {
            if ((int) $version->numero > 1) {
                $modele = ModeleInvitation::query()->find($version->modele_id);
                $journal()->enregistrer('MODELES', 'VERSION_AJOUTEE', 'modele', $modele?->id,
                    "Version {$version->numero} ajoutée au modèle « {$modele?->nom} »");
            }
        });

        // Événements : seules l'annulation, la réouverture et la suppression sont sensibles.
        Evenement::updated(function (Evenement $evenement) use ($journal): void {
            if (! $evenement->wasChanged('statut')) {
                return;
            }

            $avant = Evenement::statutAnnule($evenement->getRawOriginal('statut'));
            $apres = Evenement::statutAnnule($evenement->statut);

            if ($avant !== $apres) {
                $journal()->enregistrer('EVENEMENTS', $apres ? 'ANNULATION' : 'RETABLISSEMENT', 'evenement', $evenement->id,
                    "Événement « {$evenement->nom} » ".($apres ? 'annulé' : 'rétabli'),
                    ['statut' => $evenement->getRawOriginal('statut')], ['statut' => $evenement->statut]);
            }
        });
        Evenement::deleted(fn (Evenement $evenement) => $journal()->enregistrer(
            'EVENEMENTS', 'SUPPRESSION', 'evenement', $evenement->id, "Événement « {$evenement->nom} » supprimé",
            ['nom' => $evenement->nom, 'statut' => $evenement->statut],
        ));
    }

    private static function creation(JournalService $journal, Model $modele): void
    {
        [$module, $type, $libelle] = self::identite($modele);

        $journal->enregistrer($module, 'CREATION', $type, $modele->getKey(), "{$libelle} : création",
            null, self::valeurs($modele, $modele->getAttributes()));
    }

    private static function suppression(JournalService $journal, Model $modele): void
    {
        [$module, $type, $libelle] = self::identite($modele);

        $journal->enregistrer($module, 'SUPPRESSION', $type, $modele->getKey(), "{$libelle} : suppression",
            self::valeurs($modele, $modele->getAttributes()));
    }

    private static function modification(JournalService $journal, Model $modele): void
    {
        $changes = $modele->getChanges();
        unset($changes['updated_at']);

        // Le paiement est déjà journalisé par sa propre entrée.
        if ($modele instanceof Commande && ($changes['statut'] ?? null) === 'PAYEE') {
            return;
        }

        [$module, $type, $libelle] = self::identite($modele);

        if ($modele instanceof User && array_key_exists('password', $changes)) {
            $journal->enregistrer('SECURITE', 'MOT_DE_PASSE', $type, $modele->getKey(), "{$libelle} : mot de passe modifié");
            unset($changes['password']);
        }

        $publication = $modele instanceof ModeleInvitation && ! empty($changes['version_publiee_id']);

        // Détacher la version publiée précède toujours la suppression du modèle.
        if ($modele instanceof ModeleInvitation && ! $publication) {
            unset($changes['version_publiee_id']);
        }

        $champs = array_intersect_key($changes, array_flip([...self::CHAMPS[$modele::class], 'configuration']));

        if ($champs === []) {
            return;
        }

        $nouvelles = self::valeurs($modele, $champs);
        $anciennes = collect(array_keys($nouvelles))
            ->mapWithKeys(fn (string $champ): array => [$champ => $modele->getRawOriginal($champ)])->all();

        $action = 'MODIFICATION';
        $suite = 'modification ('.implode(', ', array_keys($champs)).')';

        if ($publication) {
            [$action, $suite] = ['PUBLICATION', 'version publiée'];
        } elseif ($modele instanceof Commande && ($champs['statut'] ?? null) === 'ANNULEE') {
            [$action, $suite] = ['ANNULATION', 'annulation'];
        } elseif ($modele instanceof User && array_key_exists('statut', $champs)) {
            [$action, $suite] = $champs['statut'] === 'ACTIF' ? ['REACTIVATION', 'réactivation'] : ['SUSPENSION', 'suspension'];
        }

        $journal->enregistrer($module, $action, $type, $modele->getKey(), "{$libelle} : {$suite}", $anciennes, $nouvelles);
    }

    /** @return array{0: string, 1: string, 2: string} module, type d'entité, libellé */
    public static function identite(Model $modele): array
    {
        return match (true) {
            $modele instanceof User => ['UTILISATEURS', 'utilisateur', 'Compte « '.trim($modele->prenom.' '.$modele->nom).' »'],
            $modele instanceof Role => ['UTILISATEURS', 'role', "Rôle « {$modele->nom} »"],
            $modele instanceof Permission => ['UTILISATEURS', 'permission', "Permission « {$modele->nom} »"],
            $modele instanceof Pack => ['COMMERCIAL', 'pack', "Pack « {$modele->nom} »"],
            $modele instanceof Commande => ['COMMERCIAL', 'commande', "Commande {$modele->reference}"],
            default => ['MODELES', 'modele', "Modèle « {$modele->nom} »"],
        };
    }

    /**
     * @param  array<string, mixed>  $attributs
     * @return array<string, mixed>
     */
    private static function valeurs(Model $modele, array $attributs): array
    {
        $valeurs = array_intersect_key($attributs, array_flip(self::CHAMPS[$modele::class]));

        // La configuration est trop volumineuse : on note seulement qu'elle change.
        if (array_key_exists('configuration', $attributs) && $modele->wasChanged('configuration')) {
            $valeurs['configuration'] = 'modifiée';
        }

        return $valeurs;
    }
}
