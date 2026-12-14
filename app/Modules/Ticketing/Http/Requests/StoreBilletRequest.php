<?php

namespace App\Modules\Ticketing\Http\Requests;

use App\Models\User;
use App\Modules\Ticketing\Models\Billet;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StoreBilletRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User
            && ($this->user()->hasRole('ADMIN') || $this->user()->hasRole('ORGANISATEUR'))
            && $this->user()->can('viewAny', Billet::class);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $isAdmin = $this->user()?->hasRole('ADMIN') ?? false;
        $invitationRule = Rule::exists('invitations', 'id');

        if (! $isAdmin) {
            $invitationRule->where(fn ($query) => $query->whereIn(
                'evenement_id',
                DB::table('evenements')
                    ->select('evenements.id')
                    ->join('organisations', 'organisations.id', '=', 'evenements.organisation_id')
                    ->where('organisations.utilisateur_responsable_id', $this->user()->id),
            ));
        }

        $inviteRule = Rule::exists('invites', 'id')->where(fn ($query) => $query->whereIn(
            'evenement_id',
            DB::table('invitations')
                ->select('evenement_id')
                ->where('id', $this->input('invitation_id')),
        ));

        return [
            'invitation_id' => ['required', 'integer', $invitationRule],
            'invite_id' => ['sometimes', 'nullable', 'integer', $inviteRule],
            'type_billet' => ['required', 'string', 'max:255'],
            'date_expiration' => ['sometimes', 'nullable', 'date'],
        ];
    }
}
