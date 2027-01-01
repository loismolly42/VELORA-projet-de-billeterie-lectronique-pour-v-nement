<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Catégories d'alertes qu'un administrateur a coupées pour lui-même.
        Schema::create('preferences_notifications', function (Blueprint $table) {
            $table->foreignId('user_id')->primary()->constrained('users')->cascadeOnDelete();
            $table->json('categories_desactivees');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preferences_notifications');
    }
};
