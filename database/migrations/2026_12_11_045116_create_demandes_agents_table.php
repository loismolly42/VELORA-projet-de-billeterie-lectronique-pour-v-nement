<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes_agents', function (Blueprint $table) {
            $table->id();

            // Événement concerné
            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            // Organisateur à l'origine de la demande
            $table->foreignId('utilisateur_id')
                ->constrained('users')
                ->restrictOnDelete();

            // Nombre d'agents souhaités
            $table->unsignedInteger('nombre_agents');

            // Période de la mission
            $table->dateTime('date_debut');
            $table->dateTime('date_fin');

            // Lieu de la mission
            $table->string('lieu_mission');

            // Description du besoin
            $table->text('description_besoin')->nullable();

            // Coût de la prestation
            $table->decimal('montant', 12, 2)->nullable();
            $table->char('devise', 3)->default('XAF');

            // État de la demande
            $table->string('statut')->default('EN_ATTENTE');

            $table->timestamps();

            // Index
            $table->index(['evenement_id', 'statut']);
            $table->index(['utilisateur_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes_agents');
    }
};
