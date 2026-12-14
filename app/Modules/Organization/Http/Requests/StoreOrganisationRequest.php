<?php

namespace App\Modules\Organization\Http\Requests;

use App\Modules\Organization\Models\Organisation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrganisationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Organisation::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'type_organisation' => ['sometimes', 'required', 'string', 'max:255'],
            'adresse' => ['sometimes', 'nullable', 'string', 'max:255'],
            'telephone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'utilisateur_responsable_id' => [
                Rule::requiredIf(fn (): bool => $this->user()?->hasRole('ADMIN') ?? false),
                Rule::prohibitedIf(fn (): bool => ! ($this->user()?->hasRole('ADMIN') ?? false)),
                'integer',
                'exists:users,id',
            ],
        ];
    }
}
