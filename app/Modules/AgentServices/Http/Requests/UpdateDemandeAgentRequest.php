<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use App\Modules\AgentServices\Models\DemandeAgent;
use Illuminate\Foundation\Http\FormRequest;

class UpdateDemandeAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $demande = $this->route('demande_agent');

        return $demande instanceof DemandeAgent
            && $this->user() instanceof User
            && $this->user()->can('update', $demande);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        if ($this->user()->hasRole('ADMIN')) {
            return [
                'nombre_agents' => ['sometimes', 'required', 'integer', 'min:1'],
                'date_debut' => ['sometimes', 'required', 'date'],
                'date_fin' => ['sometimes', 'required', 'date', 'after_or_equal:date_debut'],
                'lieu_mission' => ['sometimes', 'required', 'string', 'max:255'],
                'description_besoin' => ['sometimes', 'nullable', 'string'],
                'montant' => ['sometimes', 'nullable', 'numeric', 'min:0'],
                'devise' => ['sometimes', 'required', 'string', 'size:3'],
                'statut' => ['sometimes', 'required', 'string', 'max:255'],
            ];
        }

        return [
            'nombre_agents' => ['sometimes', 'required', 'integer', 'min:1'],
            'date_debut' => ['sometimes', 'required', 'date'],
            'date_fin' => ['sometimes', 'required', 'date', 'after_or_equal:date_debut'],
            'lieu_mission' => ['sometimes', 'required', 'string', 'max:255'],
            'description_besoin' => ['sometimes', 'nullable', 'string'],
            'montant' => ['prohibited'],
            'devise' => ['prohibited'],
            'statut' => ['prohibited'],
        ];
    }
}
