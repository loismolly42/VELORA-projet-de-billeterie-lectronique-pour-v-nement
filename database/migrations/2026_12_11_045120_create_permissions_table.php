<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permissions', function (Blueprint $table) {
            $table->id();

            // Nom et code de la permission
            $table->string('nom');
            $table->string('code')->unique();

            // Module auquel appartient la permission
            $table->string('module');

            // Description de l'autorisation
            $table->text('description')->nullable();

            $table->timestamps();

            // Index
            $table->index('module');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permissions');
    }
};
