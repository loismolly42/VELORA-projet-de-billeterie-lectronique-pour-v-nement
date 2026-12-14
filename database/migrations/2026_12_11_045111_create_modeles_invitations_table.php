```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('modeles_invitations', function (Blueprint $table) {
            $table->id();

            // Informations du modèle
            $table->string('nom');
            $table->text('description')->nullable();

            // Fichier graphique du modèle
            $table->string('fichier_fond')->nullable();

            // Configuration graphique : dimensions, QR code, textes, positions...
            $table->json('configuration')->nullable();

            // Disponibilité du modèle
            $table->string('statut')->default('ACTIF');

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index('nom');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('modeles_invitations');
    }
};
