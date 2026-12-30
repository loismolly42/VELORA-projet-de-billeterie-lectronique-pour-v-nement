<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Modèles réservés à des packs. Un modèle sans aucune ligne reste
     * disponible pour toute commande payée.
     */
    public function up(): void
    {
        Schema::create('modele_pack', function (Blueprint $table): void {
            $table->foreignId('modele_id')->constrained('modeles_invitations')->cascadeOnDelete();
            // Pas de cascade : supprimer le pack rendrait le modèle gratuit.
            $table->foreignId('pack_id')->constrained('packs')->restrictOnDelete();
            $table->primary(['modele_id', 'pack_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('modele_pack');
    }
};
