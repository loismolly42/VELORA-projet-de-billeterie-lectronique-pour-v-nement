<?php

namespace App\Modules\GuestManagement\Http\Requests;

use App\Models\User;
use App\Modules\GuestManagement\Models\Invite;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class UpdateInviteRequest extends FormRequest
{
    public function authorize(): bool
    {
        $invite = $this->route('invite');

        return $invite instanceof Invite
            && $this->user() instanceof User
            && $this->user()->can('update', $invite);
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
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'prenom' => ['sometimes', 'nullable', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'telephone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'statut' => [
                Rule::prohibitedIf(fn (): bool => ! $isAdmin),
                'sometimes',
                'required',
                'string',
                'max:255',
            ],
            'evenement_id' => ['sometimes', 'required', 'integer', $eventRule],
        ];
    }
}
