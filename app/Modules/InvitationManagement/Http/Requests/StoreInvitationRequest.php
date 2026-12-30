<?php

namespace App\Modules\InvitationManagement\Http\Requests;

use App\Models\User;
use App\Modules\Commercial\Rules\PlacesValides;
use App\Modules\InvitationManagement\Models\Invitation;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StoreInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User
            && ($this->user()->hasRole('ADMIN') || $this->user()->hasRole('ORGANISATEUR'))
            && $this->user()->can('viewAny', Invitation::class);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $isAdmin = $this->user()?->hasRole('ADMIN') ?? false;
        $eventRule = Rule::exists('evenements', 'id');

        if (! $isAdmin) {
            $eventRule->where(fn ($query) => $query->whereIn(
                'organisation_id',
                DB::table('organisations')
                    ->select('id')
                    ->where('utilisateur_responsable_id', $this->user()->id),
            ));
        }

        return [
            'evenement_id' => ['required', 'integer', $eventRule],
            'modele_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('modeles_invitations', 'id')->where('statut', 'ACTIF'),
            ],
            'type_invitation' => ['required', 'string', 'max:255'],
            'canal_envoi' => ['sometimes', 'nullable', 'string', 'max:255'],
            'date_envoi' => [
                Rule::prohibitedIf(fn (): bool => ! $isAdmin),
                'sometimes',
                'nullable',
                'date',
            ],
            'statut' => [
                Rule::prohibitedIf(fn (): bool => ! $isAdmin),
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'personnalisation' => ['sometimes', 'nullable', 'array', new PlacesValides],
        ];
    }
}
