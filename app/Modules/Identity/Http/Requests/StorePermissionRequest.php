<?php

namespace App\Modules\Identity\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePermissionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'alpha_dash:ascii', 'max:255', 'unique:permissions,code'],
            'module' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ];
    }
}
