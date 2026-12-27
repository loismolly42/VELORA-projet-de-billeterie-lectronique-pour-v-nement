<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            // Jeton secret du lien individuel de l'invité
            $table->string('jeton_acces', 64)->nullable()->unique();
            // Réponse de l'invité : CONFIRME ou DECLINE
            $table->string('reponse_rsvp')->nullable();
            $table->dateTime('date_reponse')->nullable();
        });

        // Les invitations déjà créées reçoivent elles aussi un lien.
        DB::table('invitations')->whereNull('jeton_acces')->orderBy('id')->pluck('id')
            ->each(fn ($id) => DB::table('invitations')->where('id', $id)->update(['jeton_acces' => Str::random(40)]));
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropUnique(['jeton_acces']);
            $table->dropColumn(['jeton_acces', 'reponse_rsvp', 'date_reponse']);
        });
    }
};
