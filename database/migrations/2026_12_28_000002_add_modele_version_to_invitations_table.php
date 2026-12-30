<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Version figée de l'invitation : elle ne peut pas être supprimée tant qu'elle sert.
        Schema::table('invitations', function (Blueprint $table): void {
            $table->foreignId('modele_version_id')->nullable()->constrained('modeles_versions')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('modele_version_id');
        });
    }
};
