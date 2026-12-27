<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demandes_acces', function (Blueprint $table) {
            $table->id();

            // Référence communiquée au client (ex. VLR-2026-0042), générée après l'insertion
            $table->string('reference')->nullable()->unique();

            // Demandeur
            $table->string('prenom', 100);
            $table->string('nom', 100);
            $table->string('email');
            $table->string('whatsapp', 30);
            $table->string('ville_pays_residence');
            $table->string('source_decouverte')->nullable();
            $table->string('source_decouverte_precision')->nullable();

            // Événement
            $table->string('nom_evenement');
            $table->string('type_evenement');
            $table->string('type_evenement_precision')->nullable();
            $table->string('duree_evenement');
            $table->date('date_evenement');
            $table->date('date_fin_evenement')->nullable();
            $table->time('heure_debut')->nullable();
            $table->time('heure_fin')->nullable();
            $table->string('pays_evenement');
            $table->string('ville_evenement');
            $table->string('lieu_reception');
            $table->unsignedInteger('nombre_invites');

            // Services souhaités
            $table->json('services');
            $table->unsignedSmallInteger('nombre_agents')->nullable();
            $table->boolean('demande_conseil')->default(false);

            // Informations complémentaires
            $table->string('budget_estimatif')->default('NON_PRECISE');
            $table->text('besoins_particuliers')->nullable();
            $table->text('commentaires')->nullable();

            // Suivi commercial
            $table->string('statut')->default('NOUVELLE');
            $table->char('langue', 2)->default('fr');

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index('email');
            $table->index('date_evenement');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demandes_acces');
    }
};
