<?php

namespace App\Modules\Payments\Http\Requests;

use App\Modules\Payments\Models\Paiement;
use Illuminate\Foundation\Http\FormRequest;

class IndexPaiementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Paiement::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'statut' => ['sometimes', 'string', 'max:255'],
            'methode' => ['sometimes', 'string', 'max:255'],
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['sometimes', 'date', 'after_or_equal:date_debut'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
