<?php

namespace Tests\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Pour les tests qui construisent leur propre schéma : ajoute les tables des
 * droits (vraies migrations) et donne à un événement une commande payée.
 */
trait AccordeDesDroits
{
    private function preparerTablesDroits(): void
    {
        foreach ([
            'packs' => '2026_12_11_045107_create_packs_table',
            'commandes' => '2026_12_11_045109_create_commandes_table',
            'modele_pack' => '2026_12_29_000000_create_modele_pack_table',
        ] as $table => $migration) {
            if (! Schema::hasTable($table)) {
                (require database_path("migrations/$migration.php"))->up();
            }
        }

        if (! Schema::hasTable('affectations_agents')) {
            Schema::create('affectations_agents', function ($table): void {
                $table->id();
                $table->foreignId('evenement_id');
                $table->string('statut');
            });
        }
    }

    private function accorderDroits(int $evenementId, int $personnes = 1000, int $agents = 50): void
    {
        $this->preparerTablesDroits();

        DB::table('commandes')->insert([
            'reference' => (string) Str::ulid(),
            'utilisateur_id' => DB::table('evenements')
                ->join('organisations', 'organisations.id', '=', 'evenements.organisation_id')
                ->where('evenements.id', $evenementId)
                ->value('utilisateur_responsable_id'),
            'evenement_id' => $evenementId,
            'type_commande' => 'ACHAT_PACK',
            'quota_invitations' => $personnes,
            'nb_agents_autorises' => $agents,
            'montant' => 0,
            'statut' => 'PAYEE',
            'date_commande' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
