<?php

namespace App\Modules\InvitationManagement\Http\Requests;

use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Foundation\Http\FormRequest;

class UpdateModeleInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $modele = $this->route('modele_invitation');

        return $modele instanceof ModeleInvitation
            && ($this->user()?->can('update', $modele) ?? false);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'pack_ids' => ['sometimes', 'array'],
            'pack_ids.*' => ['integer', 'distinct', 'exists:packs,id'],
            'fichier_fond' => ['sometimes', 'nullable', 'string', 'max:255'],
            'configuration' => ['sometimes', 'nullable', 'array'],
            'statut' => ['sometimes', 'required', 'string', 'in:BROUILLON,ACTIF,INACTIF,ARCHIVE'],
        ];
    }
}
