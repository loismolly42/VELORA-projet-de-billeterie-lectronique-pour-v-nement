<?php

namespace App\Modules\Commercial\Http\Requests;

use App\Models\User;
use App\Modules\Commercial\Models\Commande;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCommandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User
            && $this->user()->hasRole('ADMIN');
    }

    /**
     * @return array<string, array<int, string|ValidationRule>>
     */
    public function rules(): array
    {
        return [
            'reference' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('commandes', 'reference')->ignore($this->route('commande')),
            ],
            'utilisateur_id' => ['sometimes', 'required', 'integer', 'exists:users,id'],
            'evenement_id' => ['sometimes', 'required', 'integer', 'exists:evenements,id'],
            'pack_id' => ['sometimes', 'nullable', 'integer', 'exists:packs,id'],
            'type_commande' => ['sometimes', 'required', 'string', 'max:255'],
            'quota_invitations' => ['sometimes', 'required', 'integer', 'min:0'],
            'nb_agents_autorises' => ['sometimes', 'required', 'integer', 'min:0'],
            'montant' => ['sometimes', 'required', 'numeric', 'min:0'],
            'devise' => ['sometimes', 'required', 'string', 'size:3'],
            'statut' => $this->reglesStatut(),
            'date_commande' => ['sometimes', 'required', 'date'],
        ];
    }

    /**
     * PAYEE n'est posé que par PaiementService. Renvoyer le statut inchangé
     * reste permis, et une commande payée ne peut qu'être annulée.
     *
     * @return array<int, mixed>
     */
    private function reglesStatut(): array
    {
        $actuel = (string) $this->route('commande')?->statut;
        $permis = $actuel === 'PAYEE' ? ['ANNULEE'] : Commande::STATUTS_MANUELS;

        return ['sometimes', 'required', Rule::in([...$permis, $actuel])];
    }
}
