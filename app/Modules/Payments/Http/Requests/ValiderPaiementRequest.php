<?php

namespace App\Modules\Payments\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ValiderPaiementRequest extends FormRequest
{
    /** Moyens par lesquels le client a réglé ; la validation reste manuelle. */
    public const METHODES = ['ESPECES', 'VIREMENT', 'MTN_MOMO', 'ORANGE_MONEY', 'AUTRE'];

    public function authorize(): bool
    {
        return $this->user()?->hasRole('ADMIN') ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'methode' => ['required', 'string', Rule::in(self::METHODES)],
            // Une même transaction ne peut pas payer deux commandes.
            'reference_transaction' => ['sometimes', 'nullable', 'string', 'max:255', 'unique:paiements,reference_transaction'],
        ];
    }
}
