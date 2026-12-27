<?php

namespace App\Modules\Commercial\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreDemandeAccesRequest extends FormRequest
{
    public const SOURCES = [
        'INSTAGRAM', 'FACEBOOK', 'TIKTOK', 'RECOMMANDATION', 'GOOGLE', 'EVENEMENT_VELORA', 'AUTRE',
    ];

    public const TYPES_EVENEMENT = [
        'MARIAGE', 'ANNIVERSAIRE', 'SOIREE_PRIVEE', 'FIANCAILLES', 'EVENEMENT_FAMILIAL', 'GALA_RECEPTION', 'AUTRE',
    ];

    public const DUREES = ['UNE_JOURNEE', 'PLUSIEURS_JOURS'];

    public const SERVICES = [
        'INVITATIONS_NUMERIQUES', 'INVITATIONS_NOMINATIVES', 'BILLETS_QR', 'DISTRIBUTION_WHATSAPP',
        'DISTRIBUTION_SMS', 'DISTRIBUTION_EMAIL', 'GESTION_RSVP', 'CONTROLE_ACCES', 'AGENTS_CONTROLE',
        'IMPRESSION_INVITATIONS', 'BRACELETS',
    ];

    public const BUDGETS = [
        'NON_PRECISE', 'MOINS_250K', 'DE_250K_A_500K', 'DE_500K_A_1M', 'PLUS_1M',
    ];

    // Route publique : aucune authentification, la limitation de débit est portée par la route.
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            // Demandeur
            'prenom' => ['required', 'string', 'max:100'],
            'nom' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'whatsapp' => ['required', 'string', 'regex:/^[0-9+().\s-]{6,30}$/'],
            'ville_pays_residence' => ['required', 'string', 'max:255'],
            'source_decouverte' => ['nullable', Rule::in(self::SOURCES)],
            'source_decouverte_precision' => ['nullable', 'string', 'max:255'],

            // Événement
            'nom_evenement' => ['required', 'string', 'max:255'],
            'type_evenement' => ['required', Rule::in(self::TYPES_EVENEMENT)],
            'type_evenement_precision' => ['nullable', 'string', 'max:255'],
            'duree_evenement' => ['required', Rule::in(self::DUREES)],
            'date_evenement' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'date_fin_evenement' => [
                'required_if:duree_evenement,PLUSIEURS_JOURS',
                'nullable',
                'date_format:Y-m-d',
                'after_or_equal:date_evenement',
            ],
            'heure_debut' => ['nullable', 'date_format:H:i'],
            'heure_fin' => ['nullable', 'date_format:H:i'],
            'pays_evenement' => ['required', 'string', 'max:255'],
            'ville_evenement' => ['required', 'string', 'max:255'],
            'lieu_reception' => ['required', 'string', 'max:255'],
            'nombre_invites' => ['required', 'integer', 'min:10', 'max:100000'],

            // Services
            'services' => ['present', 'array'],
            'services.*' => ['string', 'distinct', Rule::in(self::SERVICES)],
            'nombre_agents' => ['nullable', 'integer', 'between:1,50'],
            'demande_conseil' => ['sometimes', 'boolean'],

            // Informations complémentaires
            'budget_estimatif' => ['nullable', Rule::in(self::BUDGETS)],
            'besoins_particuliers' => ['nullable', 'string', 'max:2000'],
            'commentaires' => ['nullable', 'string', 'max:2000'],

            // Langue de l'interface au moment de la demande (pour répondre dans la bonne langue)
            'langue' => ['nullable', Rule::in(['fr', 'en'])],
        ];
    }
}
