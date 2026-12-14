```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commandes', function (Blueprint $table) {
            $table->id();

            // Référence unique de la commande
            $table->string('reference')->unique();

            // Acheteur et événement concerné
            $table->foreignId('utilisateur_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('evenement_id')
                ->constrained('evenements')
                ->restrictOnDelete();

            // Pack associé (facultatif pour une extension indépendante)
            $table->foreignId('pack_id')
                ->nullable()
                ->constrained('packs')
                ->restrictOnDelete();

            // Type de commande
            $table->string('type_commande');

            // Quotas accordés par cette commande
            $table->unsignedInteger('quota_invitations');
            $table->unsignedInteger('nb_agents_autorises')->default(0);

            // Montant facturé
            $table->decimal('montant', 12, 2);
            $table->char('devise', 3)->default('XAF');

            // État de la commande
            $table->string('statut')->default('EN_ATTENTE');

            $table->dateTime('date_commande');

            $table->timestamps();

            // Index
            $table->index('type_commande');
            $table->index('statut');
            $table->index(['evenement_id', 'statut']);
            $table->index('utilisateur_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};
