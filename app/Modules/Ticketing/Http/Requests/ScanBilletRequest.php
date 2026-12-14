<?php

namespace App\Modules\Ticketing\Http\Requests;

use App\Models\User;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Foundation\Http\FormRequest;

class ScanBilletRequest extends FormRequest
{
    public function authorize(): bool
    {
        $billet = $this->route('billet');

        return $billet instanceof Billet
            && $this->user() instanceof User
            && $this->user()->can('scan', $billet);
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'appareil' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
