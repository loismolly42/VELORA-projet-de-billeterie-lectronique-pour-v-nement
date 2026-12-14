<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invites', function (Blueprint $table) {
            $table->id();

            // Informations de l'invité
            $table->string('nom');
            $table->string('prenom')->nullable();
            $table->string('email')->nullable();
            $table->string('telephone')->nullable();

            // État de l'invité
            $table->string('statut')->default('ACTIF');

            // Événement concerné
            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index(['evenement_id', 'nom']);
            $table->index('email');
            $table->index('telephone');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invites');
    }
};
