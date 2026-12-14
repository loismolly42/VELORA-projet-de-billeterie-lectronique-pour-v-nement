<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAffectationAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User && $this->user()->hasRole('ADMIN');
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'agent_id' => [
                'required',
                'integer',
                Rule::exists('agents', 'id')->where('statut', 'ACTIF'),
                Rule::unique('affectations_agents', 'agent_id')
                    ->where('evenement_id', $this->input('evenement_id')),
            ],
            'evenement_id' => ['required', 'integer', Rule::exists('evenements', 'id')],
            'date_affectation' => ['sometimes', 'date'],
            'date_fin' => ['sometimes', 'nullable', 'date', 'after_or_equal:date_affectation'],
            'statut' => ['sometimes', 'string', 'max:255'],
        ];
    }
}
