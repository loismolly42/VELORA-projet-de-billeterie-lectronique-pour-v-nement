```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $table) {
            $table->id();

            // Compte utilisateur associé à l'agent
            $table->foreignId('utilisateur_id')
                ->nullable()
                ->unique()
                ->constrained('users')
                ->nullOnDelete();

            // Origine de l'agent
            $table->string('type_agent');

            // État du profil
            $table->string('statut')->default('ACTIF');

            // Informations complémentaires
            $table->json('informations_complementaires')->nullable();

            $table->timestamps();

            // Index
            $table->index('type_agent');
            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agents');
    }
};
