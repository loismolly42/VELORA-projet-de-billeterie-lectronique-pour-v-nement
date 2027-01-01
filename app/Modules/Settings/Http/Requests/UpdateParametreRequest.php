<?php

namespace App\Modules\Settings\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateParametreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasRole('ADMIN');
    }

    /**
     * Un champ absent reste inchangé ; un champ vide est effacé.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'contact_email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'contact_telephone' => ['sometimes', 'nullable', 'string', 'max:30', 'regex:/^\+?[0-9 ().\-]{6,}$/'],
            'adresse' => ['sometimes', 'nullable', 'string', 'max:500'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'conditions_vente' => ['sometimes', 'nullable', 'string', 'max:20000'],
        ];
    }
}
