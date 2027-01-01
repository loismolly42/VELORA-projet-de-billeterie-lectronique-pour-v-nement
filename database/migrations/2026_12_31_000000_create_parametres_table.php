<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Une seule ligne : coordonnées publiques et conditions de vente.
        Schema::create('parametres', function (Blueprint $table) {
            $table->id();
            $table->string('contact_email')->nullable();
            $table->string('contact_telephone', 30)->nullable();
            $table->string('adresse', 500)->nullable();
            $table->text('description')->nullable();
            $table->text('conditions_vente')->nullable();
            $table->timestamp('conditions_mises_a_jour_le')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('parametres');
    }
};
