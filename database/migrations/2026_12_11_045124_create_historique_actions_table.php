<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('historique_actions', function (Blueprint $table) {
            $table->id();

            // Utilisateur ayant effectué l'action
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Nature de l'action
            $table->string('action');

            // Module concerné
            $table->string('module');

            // Entité concernée
            $table->string('entite_type')->nullable();
            $table->unsignedBigInteger('entite_id')->nullable();

            // Description de l'action
            $table->text('description')->nullable();

            // Valeurs avant et après modification
            $table->json('anciennes_valeurs')->nullable();
            $table->json('nouvelles_valeurs')->nullable();

            // Informations techniques
            $table->string('adresse_ip', 45)->nullable();
            $table->text('user_agent')->nullable();

            // Date de l'action
            $table->timestamp('created_at')->useCurrent();

            // Index
            $table->index(['user_id', 'created_at']);
            $table->index(['module', 'created_at']);
            $table->index(['entite_type', 'entite_id']);
            $table->index('action');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historique_actions');
    }
};
