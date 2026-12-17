<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('journaux_scans', function (Blueprint $table) {
            $table->foreignId('utilisateur_id')
                ->nullable()
                ->after('agent_id')
                ->constrained('users')
                ->nullOnDelete();

            $table->index(
                ['utilisateur_id', 'date_heure_scan'],
                'journaux_utilisateur_date_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('journaux_scans', function (Blueprint $table) {
            $table->dropIndex('journaux_utilisateur_date_index');
            $table->dropConstrainedForeignId('utilisateur_id');
        });
    }
};
