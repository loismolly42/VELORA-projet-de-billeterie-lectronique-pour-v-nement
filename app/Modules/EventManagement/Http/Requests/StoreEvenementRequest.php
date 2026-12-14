<?php

namespace App\Modules\EventManagement\Http\Requests;

use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEvenementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Evenement::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'type_evenement' => ['required', 'string', 'max:255'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['sometimes', 'nullable', 'date', 'after_or_equal:date_debut'],
            'lieu' => ['required', 'string', 'max:255'],
            'adresse' => ['sometimes', 'nullable', 'string'],
            'statut' => ['sometimes', 'required', 'string', 'max:255'],
            'organisation_id' => [
                'required',
                'integer',
                Rule::exists('organisations', 'id')->where(
                    fn ($query) => $query->when(
                        ! ($this->user()?->hasRole('ADMIN') ?? false),
                        fn ($query) => $query->where(
                            'utilisateur_responsable_id',
                            $this->user()->id,
                        ),
                    ),
                ),
            ],
        ];
    }
}
