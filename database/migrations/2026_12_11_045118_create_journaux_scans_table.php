<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journaux_scans', function (Blueprint $table) {
            $table->id();

            // Billet contrôlé
            $table->foreignId('billet_id')
                ->nullable()
                ->constrained('billets')
                ->nullOnDelete();

            // Agent ayant effectué le contrôle
            $table->foreignId('agent_id')
                ->nullable()
                ->constrained('agents')
                ->nullOnDelete();

            // Événement dans lequel le scan a été effectué
            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            // Résultat du contrôle
            $table->string('resultat');

            // Informations sur l'appareil utilisé
            $table->string('appareil')->nullable();

            // Date et heure du scan
            $table->dateTime('date_heure_scan');

            // Date de création du journal
            $table->timestamp('created_at')->useCurrent();

            // Index
            $table->index(['evenement_id', 'date_heure_scan']);
            $table->index(['billet_id', 'date_heure_scan']);
            $table->index(['agent_id', 'date_heure_scan']);
            $table->index('resultat');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journaux_scans');
    }
};
