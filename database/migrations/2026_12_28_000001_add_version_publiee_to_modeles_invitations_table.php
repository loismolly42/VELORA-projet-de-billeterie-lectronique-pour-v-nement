<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('modeles_invitations', function (Blueprint $table): void {
            $table->foreignId('version_publiee_id')->nullable()->constrained('modeles_versions')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('modeles_invitations', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('version_publiee_id');
        });
    }
};
