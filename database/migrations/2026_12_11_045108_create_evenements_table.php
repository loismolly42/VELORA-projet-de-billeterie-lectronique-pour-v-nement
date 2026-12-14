<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('evenements', function (Blueprint $table) {
            $table->id();

            // Informations générales
            $table->string('nom');
            $table->text('description')->nullable();
            $table->string('type_evenement');

            // Dates de l'événement
            $table->dateTime('date_debut');
            $table->dateTime('date_fin')->nullable();

            // Localisation
            $table->string('lieu');
            $table->text('adresse')->nullable();

            // Gestion de l'événement
            $table->string('statut')->default('BROUILLON');

            // Organisation propriétaire
            $table->foreignId('organisation_id')
                ->constrained('organisations')
                ->restrictOnDelete();

            $table->timestamps();

            // Index pour les recherches
            $table->index('statut');
            $table->index('type_evenement');
            $table->index('date_debut');
            $table->index(['organisation_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evenements');
    }
};
