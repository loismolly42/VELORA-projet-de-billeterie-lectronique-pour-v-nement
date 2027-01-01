<?php

namespace App\Modules\Notifications\Notifications;

use Illuminate\Notifications\Notification;

/** Alerte enregistrée en base ; aucun e-mail ni SMS n'est envoyé. */
class Alerte extends Notification
{
    /**
     * @param  array<string, mixed>  $donnees
     */
    public function __construct(private readonly array $donnees) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return $this->donnees;
    }
}
