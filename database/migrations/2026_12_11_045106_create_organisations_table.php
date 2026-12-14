<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organisations', function (Blueprint $table) {
            $table->id();

            $table->string('nom');
            $table->string('type_organisation')->default('INDIVIDUELLE');

            $table->string('adresse')->nullable();
            $table->string('telephone')->nullable();
            $table->string('email')->nullable();

            $table->foreignId('utilisateur_responsable_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->timestamps();

            $table->index('type_organisation');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organisations');
    }
};
