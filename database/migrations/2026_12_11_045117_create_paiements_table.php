<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();

            // Commande associée (achat de pack ou extension)
            $table->foreignId('commande_id')
                ->nullable()
                ->constrained('commandes')
                ->restrictOnDelete();

            // Demande de prestation d'agents associée
            $table->foreignId('demande_agent_id')
                ->nullable()
                ->constrained('demandes_agents')
                ->restrictOnDelete();

            // Utilisateur ayant effectué le paiement
            $table->foreignId('utilisateur_id')
                ->constrained('users')
                ->restrictOnDelete();

            // Montant du paiement
            $table->decimal('montant', 12, 2);
            $table->char('devise', 3)->default('XAF');

            // Moyen de paiement
            $table->string('methode');

            // Référence fournie par le prestataire
            $table->string('reference_transaction')->nullable()->unique();

            // État du paiement
            $table->string('statut')->default('EN_ATTENTE');

            // Date de confirmation du paiement
            $table->dateTime('date_paiement')->nullable();

            // Réponse brute du prestataire de paiement
            $table->json('donnees_prestataire')->nullable();

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index('methode');
            $table->index('commande_id');
            $table->index('demande_agent_id');
            $table->index('utilisateur_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
