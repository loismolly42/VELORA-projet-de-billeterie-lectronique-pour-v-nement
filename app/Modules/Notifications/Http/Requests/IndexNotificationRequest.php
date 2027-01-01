<?php

namespace App\Modules\Notifications\Http\Requests;

use App\Modules\Notifications\Services\AlerteService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexNotificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'categorie' => ['sometimes', Rule::in(AlerteService::CATEGORIES)],
            'priorite' => ['sometimes', Rule::in(AlerteService::PRIORITES)],
            'lue' => ['sometimes', 'boolean'],
            'q' => ['sometimes', 'string', 'max:100'],
            'depuis' => ['sometimes', 'date'],
            'debut_jour' => ['sometimes', 'date'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
