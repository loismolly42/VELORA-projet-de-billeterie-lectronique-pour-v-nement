<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('affectations_agents', function (Blueprint $table) {
            $table->id();

            // Agent concerné
            $table->foreignId('agent_id')
                ->constrained('agents')
                ->restrictOnDelete();

            // Événement concerné
            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            // Date de l'affectation
            $table->dateTime('date_affectation');

            // Fin éventuelle de l'affectation
            $table->dateTime('date_fin')->nullable();

            // État de l'affectation
            $table->string('statut')->default('EN_ATTENTE');

            $table->timestamps();

            // Un agent ne peut avoir qu'une affectation par événement
            $table->unique(['agent_id', 'evenement_id']);

            // Index
            $table->index(['evenement_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('affectations_agents');
    }
};
