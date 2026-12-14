<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Transférer les anciens rôles des utilisateurs
        // vers la table pivot role_user.
        DB::statement('
            INSERT INTO role_user (user_id, role_id, created_at, updated_at)
            SELECT users.id, roles.id, NOW(), NOW()
            FROM users
            INNER JOIN roles ON roles.code = users.role
        ');

        // Supprimer l'ancienne colonne devenue inutile
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });
    }

    public function down(): void
    {
        // Restaurer l'ancienne colonne
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('ORGANISATEUR');
        });

        // Restaurer le premier rôle associé à chaque utilisateur
        DB::statement('
            UPDATE users
            INNER JOIN (
                SELECT role_user.user_id, MIN(roles.code) AS role_code
                FROM role_user
                INNER JOIN roles ON roles.id = role_user.role_id
                GROUP BY role_user.user_id
            ) AS user_roles ON user_roles.user_id = users.id
            SET users.role = user_roles.role_code
        ');
    }
};
