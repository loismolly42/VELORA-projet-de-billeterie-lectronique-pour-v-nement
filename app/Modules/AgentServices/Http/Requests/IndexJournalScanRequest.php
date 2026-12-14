<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Modules\AgentServices\Models\JournalScan;
use Illuminate\Foundation\Http\FormRequest;

class IndexJournalScanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', JournalScan::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'evenement_id' => ['sometimes', 'integer', 'exists:evenements,id'],
            'resultat' => ['sometimes', 'string', 'max:255'],
            'date_debut' => ['sometimes', 'date'],
            'date_fin' => ['sometimes', 'date', 'after_or_equal:date_debut'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }
}
