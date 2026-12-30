<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Une version = un ZIP importé. Ses fichiers ne sont jamais modifiés.
        Schema::create('modeles_versions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('modele_id')->constrained('modeles_invitations')->cascadeOnDelete();
            $table->unsignedInteger('numero');
            $table->string('cle', 40)->unique();
            $table->json('manifest');
            $table->char('empreinte', 64);
            $table->unsignedBigInteger('taille');
            $table->dateTime('publiee_le')->nullable();
            $table->timestamps();
            $table->unique(['modele_id', 'numero']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('modeles_versions');
    }
};
