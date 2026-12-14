<?php

namespace App\Modules\AgentServices\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StoreDemandeAgentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() instanceof User
            && ($this->user()->hasRole('ADMIN') || $this->user()->hasRole('ORGANISATEUR'));
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $isAdmin = $this->user()->hasRole('ADMIN');
        $organizerId = $isAdmin ? $this->input('utilisateur_id') : $this->user()->id;
        $rules = [
            'evenement_id' => [
                'required',
                'integer',
                Rule::exists('evenements', 'id')->whereIn(
                    'organisation_id',
                    DB::table('organisations')
                        ->select('id')
                        ->where('utilisateur_responsable_id', $organizerId),
                ),
            ],
            'nombre_agents' => ['required', 'integer', 'min:1'],
            'date_debut' => ['required', 'date'],
            'date_fin' => ['required', 'date', 'after:date_debut'],
            'lieu_mission' => ['required', 'string', 'max:255'],
            'description_besoin' => ['sometimes', 'nullable', 'string'],
        ];

        if ($isAdmin) {
            $rules['utilisateur_id'] = [
                'required',
                'integer',
                Rule::exists('users', 'id')->whereIn(
                    'id',
                    DB::table('role_user')
                        ->join('roles', 'roles.id', '=', 'role_user.role_id')
                        ->select('role_user.user_id')
                        ->where('roles.code', 'ORGANISATEUR')
                        ->where('roles.statut', 'ACTIF'),
                ),
            ];
        } else {
            $rules['utilisateur_id'] = ['prohibited'];
        }

        return $rules;
    }
}
