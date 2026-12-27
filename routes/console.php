<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// VELORA : compte administrateur (l'inscription publique n'en crée pas).
Artisan::command('velora:admin {email} {--password=}', function (string $email) {
    $password = $this->option('password') ?: $this->secret('Mot de passe (8 caractères minimum)');

    if (strlen((string) $password) < 8) {
        $this->error('Mot de passe trop court.');

        return 1;
    }

    $user = \App\Models\User::query()->firstOrCreate(
        ['email' => $email],
        ['nom' => 'Admin', 'prenom' => 'VELORA', 'password' => $password, 'statut' => 'ACTIF'],
    );
    $role = \App\Modules\Identity\Models\Role::query()->firstOrCreate(
        ['code' => 'ADMIN'],
        ['nom' => 'Administrateur', 'statut' => 'ACTIF'],
    );
    $user->roles()->syncWithoutDetaching([$role->id]);

    $this->info($user->wasRecentlyCreated
        ? "Compte administrateur créé : {$email}"
        : "Rôle administrateur ajouté au compte existant {$email} (mot de passe inchangé).");
})->purpose('Crée un compte administrateur VELORA');

// VELORA : les trois thèmes historiques deviennent des modèles de la bibliothèque.
Artisan::command('velora:modeles', function () {
    foreach ([
        ['Impérial Violet', 'imperial', 'MARIAGE'],
        ['Éclat Nocturne', 'nocturne', 'ANNIVERSAIRE'],
        ['Lounge Aubergine', 'lounge', 'SOIREE_PRIVEE'],
    ] as [$nom, $theme, $categorie]) {
        \App\Modules\InvitationManagement\Models\ModeleInvitation::query()->firstOrCreate(
            ['nom' => $nom],
            ['statut' => 'ACTIF', 'configuration' => [
                'composant' => 'classique',
                'version' => 1,
                'categorie' => $categorie,
                'reglages' => ['theme' => $theme],
                'fonctions' => ['rsvp', 'calendrier', 'lieu'],
            ]],
        );
    }

    $this->info('Modèles classiques installés.');
})->purpose('Installe les modèles classiques VELORA');
