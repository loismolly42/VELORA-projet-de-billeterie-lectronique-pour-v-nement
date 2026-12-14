<?php

namespace App\Modules\EventManagement\Http\Requests;

use App\Modules\EventManagement\Models\Evenement;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEvenementRequest extends FormRequest
{
    public function authorize(): bool
    {
        $evenement = $this->route('evenement');

        return $evenement instanceof Evenement
            && ($this->user()?->can('update', $evenement) ?? false);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'type_evenement' => ['sometimes', 'required', 'string', 'max:255'],
            'date_debut' => ['sometimes', 'required', 'date'],
            'date_fin' => ['sometimes', 'nullable', 'date', 'after_or_equal:date_debut'],
            'lieu' => ['sometimes', 'required', 'string', 'max:255'],
            'adresse' => ['sometimes', 'nullable', 'string'],
            'statut' => ['sometimes', 'required', 'string', 'max:255'],
            'organisation_id' => [
                'sometimes',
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
