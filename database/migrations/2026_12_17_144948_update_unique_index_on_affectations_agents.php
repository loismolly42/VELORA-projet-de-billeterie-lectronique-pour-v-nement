<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('affectations_agents', function (Blueprint $table) {
            // Créer d'abord un index indépendant pour la clé étrangère.
            $table->index(
                'utilisateur_id',
                'affectations_utilisateur_id_index'
            );
        });

        Schema::table('affectations_agents', function (Blueprint $table) {
            // Supprimer ensuite l'ancienne contrainte unique.
            $table->dropUnique('affectations_utilisateur_evenement_unique');

            // Conserver un index composite non unique pour les recherches.
            $table->index(
                ['utilisateur_id', 'evenement_id'],
                'affectations_utilisateur_evenement_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('affectations_agents', function (Blueprint $table) {
            $table->dropIndex('affectations_utilisateur_evenement_index');
            $table->dropIndex('affectations_utilisateur_id_index');

            $table->unique(
                ['utilisateur_id', 'evenement_id'],
                'affectations_utilisateur_evenement_unique'
            );
        });
    }
};