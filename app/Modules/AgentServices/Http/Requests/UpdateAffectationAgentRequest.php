<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use App\Modules\AgentServices\Models\AffectationAgent;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAffectationAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $affectation = $this->route('affectation_agent');

        return $affectation instanceof AffectationAgent
            && $this->user() instanceof User
            && $this->user()->can('update', $affectation);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'date_affectation' => ['sometimes', 'required', 'date'],
            'date_fin' => ['sometimes', 'nullable', 'date', 'after_or_equal:date_affectation'],
            'statut' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }
}
