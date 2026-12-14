```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invitations', function (Blueprint $table) {
            $table->id();

            // Référence unique de l'invitation
            $table->string('reference')->unique();

            // Événement concerné
            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            // Modèle graphique utilisé
            $table->foreignId('modele_id')
                ->nullable()
                ->constrained('modeles_invitations')
                ->nullOnDelete();

            // Type d'invitation
            $table->string('type_invitation');

            // Canal de partage ou d'envoi
            $table->string('canal_envoi')->nullable();

            // Dates importantes
            $table->dateTime('date_creation')->nullable();
            $table->dateTime('date_envoi')->nullable();

            // État de l'invitation
            $table->string('statut')->default('CREEE');

            // Personnalisation propre à cette invitation
            $table->json('personnalisation')->nullable();

            // Copie de la configuration du modèle au moment de la création
            $table->json('configuration_snapshot')->nullable();

            $table->timestamps();

            // Index
            $table->index('type_invitation');
            $table->index('statut');
            $table->index(['evenement_id', 'statut']);
            $table->index('date_creation');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invitations');
    }
};
