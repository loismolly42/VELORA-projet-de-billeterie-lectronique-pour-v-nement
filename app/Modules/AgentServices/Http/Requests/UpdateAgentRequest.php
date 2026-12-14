<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use App\Modules\AgentServices\Models\Agent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $agent = $this->route('agent');

        return $agent instanceof Agent
            && $this->user() instanceof User
            && $this->user()->can('update', $agent);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $agent = $this->route('agent');

        if ($this->user()->hasRole('ADMIN')) {
            return [
                'utilisateur_id' => [
                    'sometimes',
                    'nullable',
                    'integer',
                    Rule::exists('users', 'id'),
                    Rule::unique('agents', 'utilisateur_id')->ignore($agent->id),
                ],
                'type_agent' => ['sometimes', 'required', 'string', 'max:255'],
                'statut' => ['sometimes', 'required', 'string', 'max:255'],
                'informations_complementaires' => ['sometimes', 'nullable', 'array'],
            ];
        }

        return [
            'utilisateur_id' => ['prohibited'],
            'type_agent' => ['prohibited'],
            'statut' => ['prohibited'],
            'informations_complementaires' => ['sometimes', 'nullable', 'array'],
        ];
    }
}
