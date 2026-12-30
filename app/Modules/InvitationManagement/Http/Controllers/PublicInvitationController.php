<?php

namespace App\Modules\InvitationManagement\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\InvitationManagement\Http\Resources\PublicInvitationResource;
use App\Modules\InvitationManagement\Models\Invitation;
use Illuminate\Http\Request;

// Aucune authentification : le jeton du lien est la seule clé d'accès.
class PublicInvitationController extends Controller
{
    public function show(string $jeton): PublicInvitationResource
    {
        return new PublicInvitationResource($this->find($jeton));
    }

    public function repondre(Request $request, string $jeton): PublicInvitationResource
    {
        $data = $request->validate(['reponse' => ['required', 'string', 'in:CONFIRME,DECLINE']]);
        $invitation = $this->find($jeton);

        abort_if(
            in_array($invitation->evenement->statut, ['TERMINEE', 'ANNULEE'], true),
            409,
            'Les réponses sont closes pour cet événement.',
        );

        $invitation->update(['reponse_rsvp' => $data['reponse'], 'date_reponse' => now()]);

        return new PublicInvitationResource($invitation);
    }

    private function find(string $jeton): Invitation
    {
        // Sans billet, il n'y a rien à montrer à l'invité.
        return Invitation::query()
            ->with(['evenement', 'modeleVersion', 'billets' => fn ($query) => $query->with('invite')->latest('id')])
            ->whereHas('billets')
            ->where('jeton_acces', $jeton)
            ->firstOrFail();
    }
}
