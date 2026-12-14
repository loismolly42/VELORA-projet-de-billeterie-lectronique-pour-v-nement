<?php

namespace App\Modules\Ticketing\Http\Requests;

use App\Models\User;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Foundation\Http\FormRequest;

class UpdateBilletRequest extends FormRequest
{
    public function authorize(): bool
    {
        $billet = $this->route('billet');

        return $billet instanceof Billet
            && $this->user() instanceof User
            && $this->user()->can('update', $billet);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'type_billet' => ['sometimes', 'required', 'string', 'max:255'],
            'statut' => ['sometimes', 'required', 'string', 'max:255'],
            'date_expiration' => ['sometimes', 'nullable', 'date'],
            'qr_code' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
