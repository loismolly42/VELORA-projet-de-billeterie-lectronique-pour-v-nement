<?php

namespace App\Modules\Commercial\Http\Requests;

use App\Modules\Commercial\Models\Pack;
use Illuminate\Foundation\Http\FormRequest;

class StorePackRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Pack::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'quota_invitations' => ['required', 'integer', 'min:0'],
            'nb_agents_autorises' => ['sometimes', 'required', 'integer', 'min:0'],
            'prix' => ['required', 'numeric', 'min:0'],
            'devise' => ['sometimes', 'required', 'string', 'size:3'],
            'statut' => ['sometimes', 'required', 'string', 'max:255'],
        ];
    }
}
