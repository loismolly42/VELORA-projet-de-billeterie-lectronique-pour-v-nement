<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAgentRequest extends FormRequest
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
            'utilisateur_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('users', 'id'),
                Rule::unique('agents', 'utilisateur_id'),
            ],
            'type_agent' => ['required', 'string', 'max:255'],
            'informations_complementaires' => ['sometimes', 'nullable', 'array'],
        ];
    }
}
