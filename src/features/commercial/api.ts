import type { Locale } from "@/i18n/config";
import { apiClient } from "@/lib/api/client";
import type { AccessRequestValues } from "./schemas";
import type { AccessRequestResult } from "./types";

// POST /api/v1/demandes-acces — route publique du module Commercial (voir le backend :
// DemandeAccesController). Réponse : 201 { data: { reference, statut, ... } }.
export async function submitAccessRequest(
    values: AccessRequestValues,
    lang: Locale,
): Promise<AccessRequestResult> {
    const multiDay = values.eventDuration === "PLUSIEURS_JOURS";
    const text = (value: string) => value.trim() || null;

    const payload = {
        prenom: values.firstName.trim(),
        nom: values.lastName.trim(),
        email: values.email.trim(),
        whatsapp: values.whatsapp.trim(),
        ville_pays_residence: values.personalLocation.trim(),
        source_decouverte: values.referralSource || null,
        source_decouverte_precision:
            values.referralSource === "AUTRE" ? text(values.referralOther) : null,

        nom_evenement: values.eventName.trim(),
        type_evenement: values.eventType,
        type_evenement_precision: values.eventType === "AUTRE" ? text(values.eventTypeOther) : null,
        duree_evenement: values.eventDuration,
        date_evenement: values.eventDate,
        date_fin_evenement: multiDay ? values.eventEndDate : null,
        heure_debut: values.startTime || null,
        heure_fin: values.endTime || null,
        pays_evenement: values.eventCountry.trim(),
        ville_evenement: values.eventCity.trim(),
        lieu_reception: values.venue.trim(),
        nombre_invites: Number(values.guestCount),

        services: values.services,
        nombre_agents:
            values.services.includes("AGENTS_CONTROLE") && values.agentsCount.trim()
                ? Number(values.agentsCount)
                : null,
        demande_conseil: values.requestAdvice,

        budget_estimatif: values.budget,
        besoins_particuliers: text(values.specialNeeds),
        commentaires: text(values.comments),
        langue: lang,
    };

    const { data } = await apiClient.post<{ data?: { reference?: string } }>(
        "/demandes-acces",
        payload,
    );

    return {
        reference: data?.data?.reference,
        eventName: values.eventName.trim(),
        clientName: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
    };
}
