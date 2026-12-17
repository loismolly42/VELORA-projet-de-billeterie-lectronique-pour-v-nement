<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAffectationAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user instanceof User
            && (
                $user->hasRole('ADMIN')
                || $user->hasRole('ORGANISATEUR')
            );
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'utilisateur_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where('statut', 'ACTIF'),
            ],

            'evenement_id' => [
                'required',
                'integer',
                Rule::exists('evenements', 'id'),
            ],
        ];
    }
}