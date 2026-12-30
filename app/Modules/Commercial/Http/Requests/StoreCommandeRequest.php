<?php

namespace App\Modules\Commercial\Http\Requests;

use App\Modules\Commercial\Models\Commande;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class StoreCommandeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Commande::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $isAdmin = $this->user()?->hasRole('ADMIN') ?? false;
        $eventRule = Rule::exists('evenements', 'id');
        $packRule = Rule::exists('packs', 'id')->where('statut', 'ACTIF');

        if (! $isAdmin) {
            $eventRule->where(fn ($query) => $query->whereIn(
                'organisation_id',
                DB::table('organisations')
                    ->select('id')
                    ->where('utilisateur_responsable_id', $this->user()->id),
            ));

            return [
                'evenement_id' => ['required', 'integer', $eventRule],
                'pack_id' => ['required', 'integer', $packRule],
            ];
        }

        return [
            'reference' => ['required', 'string', 'max:255', 'unique:commandes,reference'],
            'utilisateur_id' => ['required', 'integer', 'exists:users,id'],
            'evenement_id' => ['required', 'integer', $eventRule],
            'pack_id' => ['sometimes', 'nullable', 'integer', 'exists:packs,id'],
            'type_commande' => ['required', 'string', 'max:255'],
            'quota_invitations' => ['required', 'integer', 'min:0'],
            'nb_agents_autorises' => ['sometimes', 'required', 'integer', 'min:0'],
            'montant' => ['required', 'numeric', 'min:0'],
            'devise' => ['sometimes', 'required', 'string', 'size:3'],
            // PAYEE n'est posé que par PaiementService.
            'statut' => ['sometimes', 'required', Rule::in(Commande::STATUTS_MANUELS)],
            'date_commande' => ['required', 'date'],
        ];
    }
}
