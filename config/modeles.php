<?php

// Import de modèles d'invitation au format ZIP.
return [
    'disque' => 'local',       // storage/app/private : jamais servi directement
    'dossier' => 'modeles',

    'archive_max_ko' => 25 * 1024,
    'decompresse_max_octets' => 60 * 1024 * 1024,
    'fichiers_max' => 300,

    // Extension autorisée => type MIME servi.
    'types' => [
        'html' => 'text/html; charset=utf-8',
        'css' => 'text/css; charset=utf-8',
        'js' => 'text/javascript; charset=utf-8',
        'json' => 'application/json',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'gif' => 'image/gif',
        'svg' => 'image/svg+xml',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
        'ttf' => 'font/ttf',
        'otf' => 'font/otf',
        'mp3' => 'audio/mpeg',
        'mp4' => 'video/mp4',
        'webm' => 'video/webm',
    ],

    'categories' => ['MARIAGE', 'ANNIVERSAIRE', 'FIANCAILLES', 'SOIREE_PRIVEE', 'AUTRE'],
    'experiences' => ['INTERACTIVE', 'ANIMEE', 'CLASSIQUE'],
    'fonctions' => ['rsvp', 'calendrier', 'lieu'],
];
