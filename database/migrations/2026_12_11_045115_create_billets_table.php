<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('billets', function (Blueprint $table) {
            $table->id();

            // Code unique utilisé pour identifier le billet
            $table->uuid('code_unique')->unique();

            // Chemin du fichier QR généré
            $table->string('qr_code')->nullable();

            // Type de billet
            $table->string('type_billet');

            // État du billet
            $table->string('statut')->default('VALIDE');

            // Invitation à laquelle appartient le billet
            $table->foreignId('invitation_id')
                ->constrained('invitations')
                ->restrictOnDelete();

            // Invité concerné (facultatif pour les billets non nominatifs)
            $table->foreignId('invite_id')
                ->nullable()
                ->constrained('invites')
                ->nullOnDelete();

            // Dates importantes
            $table->dateTime('date_generation');
            $table->dateTime('date_utilisation')->nullable();
            $table->dateTime('date_expiration')->nullable();

            $table->timestamps();

            // Index
            $table->index('statut');
            $table->index('invite_id');
            $table->index(['invitation_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('billets');
    }
};
