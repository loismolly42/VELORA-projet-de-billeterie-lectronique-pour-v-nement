<?php

namespace App\Modules\InvitationManagement\Http\Requests;

use App\Models\User;
use App\Modules\Commercial\Rules\PlacesValides;
use App\Modules\InvitationManagement\Models\Invitation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $invitation = $this->route('invitation');

        return $invitation instanceof Invitation
            && $this->user() instanceof User
            && $this->user()->can('update', $invitation);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $isAdmin = $this->user()?->hasRole('ADMIN') ?? false;

        $modeleActif = Rule::exists('modeles_invitations', 'id');
        $invitation = $this->route('invitation');

        // Un modèle dépublié reste utilisable par les invitations qui l'ont déjà.
        if ($this->input('modele_id') != $invitation?->modele_id) {
            $modeleActif->where('statut', 'ACTIF');
        }

        return [
            'modele_id' => ['sometimes', 'nullable', 'integer', $modeleActif],
            'type_invitation' => ['sometimes', 'required', 'string', 'max:255'],
            'canal_envoi' => ['sometimes', 'nullable', 'string', 'max:255'],
            'date_envoi' => ['sometimes', 'nullable', 'date'],
            'statut' => [
                Rule::prohibitedIf(fn (): bool => ! $isAdmin),
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'personnalisation' => ['sometimes', 'nullable', 'array', new PlacesValides],
        ];
    }
}
