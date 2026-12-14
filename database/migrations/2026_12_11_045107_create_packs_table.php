<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('packs', function (Blueprint $table) {
            $table->id();

            // Informations générales
            $table->string('nom');
            $table->text('description')->nullable();

            // Limites du pack
            $table->unsignedInteger('quota_invitations');
            $table->unsignedInteger('nb_agents_autorises')->default(0);

            // Informations financières
            $table->decimal('prix', 12, 2);
            $table->char('devise', 3)->default('XAF');

            // Gestion du pack
            $table->string('statut')->default('ACTIF');

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index('prix');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('packs');
    }
};
