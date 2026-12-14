<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();

            // Nom et code du rôle
            $table->string('nom');
            $table->string('code')->unique();

            // Description du rôle
            $table->text('description')->nullable();

            // Indique si le rôle est créé par le système
            $table->boolean('est_systeme')->default(false);

            // État du rôle
            $table->string('statut')->default('ACTIF');

            $table->timestamps();

            $table->index('statut');
        });

        // Rôles de base de la plateforme
        DB::table('roles')->insert([
            [
                'nom' => 'Administrateur',
                'code' => 'ADMIN',
                'description' => 'Gère l’ensemble de la plateforme VELORA.',
                'est_systeme' => true,
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nom' => 'Organisateur',
                'code' => 'ORGANISATEUR',
                'description' => 'Gère ses organisations et ses événements.',
                'est_systeme' => true,
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nom' => 'Agent',
                'code' => 'AGENT',
                'description' => 'Effectue le contrôle des billets lors des événements.',
                'est_systeme' => true,
                'statut' => 'ACTIF',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('roles');
    }
};
