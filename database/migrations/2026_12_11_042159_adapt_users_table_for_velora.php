<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Remplacer name par nom
            $table->renameColumn('name', 'nom');

            // Ajouter les nouvelles informations
            $table->string('prenom')->nullable()->after('nom');
            $table->string('telephone', 20)->nullable()->unique()->after('email');

            // Définir le rôle et le statut du compte
            $table->string('role', 30)->default('ORGANISATEUR');
            $table->string('statut', 20)->default('ACTIF');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Supprimer les colonnes ajoutées
            $table->dropUnique(['telephone']);
            $table->dropColumn([
                'prenom',
                'telephone',
                'role',
                'statut',
            ]);

            // Restaurer le nom initial
            $table->renameColumn('nom', 'name');
        });
    }
};
