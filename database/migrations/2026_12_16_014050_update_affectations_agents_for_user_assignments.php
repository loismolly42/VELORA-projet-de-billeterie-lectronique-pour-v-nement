<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('affectations_agents', function (Blueprint $table) {
            $table->foreignId('utilisateur_id')
                ->nullable()
                ->after('agent_id')
                ->constrained('users')
                ->nullOnDelete();

            $table->foreignId('demandeur_id')
                ->nullable()
                ->after('evenement_id')
                ->constrained('users')
                ->nullOnDelete();

            $table->foreignId('validateur_id')
                ->nullable()
                ->after('demandeur_id')
                ->constrained('users')
                ->nullOnDelete();

            $table->dateTime('date_decision')->nullable();
            $table->text('motif_refus')->nullable();
            $table->dateTime('date_revocation')->nullable();
        });

        // Récupérer les utilisateurs associés aux anciens profils agents.
        DB::statement("
            UPDATE affectations_agents
            INNER JOIN agents
                ON agents.id = affectations_agents.agent_id
            SET affectations_agents.utilisateur_id = agents.utilisateur_id
            WHERE affectations_agents.utilisateur_id IS NULL
        ");

        // Autoriser les affectations sans profil agent.
        Schema::table('affectations_agents', function (Blueprint $table) {
            $table->foreignId('agent_id')
                ->nullable()
                ->change();
        });

        // Un utilisateur ne peut avoir qu'une affectation par événement.
        $duplicates = DB::table('affectations_agents')
            ->select('utilisateur_id', 'evenement_id')
            ->whereNotNull('utilisateur_id')
            ->groupBy('utilisateur_id', 'evenement_id')
            ->havingRaw('COUNT(*) > 1')
            ->exists();

        if ($duplicates) {
            throw new RuntimeException(
                'Des affectations existantes sont en doublon pour un même utilisateur et un même événement. Corrigez-les avant de poursuivre.'
            );
        }

        Schema::table('affectations_agents', function (Blueprint $table) {
            $table->unique(
                ['utilisateur_id', 'evenement_id'],
                'affectations_utilisateur_evenement_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('affectations_agents', function (Blueprint $table) {
            $table->dropUnique(
                'affectations_utilisateur_evenement_unique'
            );

            $table->dropConstrainedForeignId('utilisateur_id');
            $table->dropConstrainedForeignId('demandeur_id');
            $table->dropConstrainedForeignId('validateur_id');

            $table->dropColumn([
                'date_decision',
                'motif_refus',
                'date_revocation',
            ]);

            // On conserve agent_id nullable pour éviter un rollback
            // impossible si des affectations sans agent existent.
        });
    }
};