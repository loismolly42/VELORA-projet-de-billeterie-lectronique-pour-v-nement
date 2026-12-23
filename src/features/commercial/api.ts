import { apiClient } from "@/lib/api/client";
import type { AccessRequestValues } from "./schemas";
import type { AccessRequestResult } from "./types";

// ⚠ Route absente du backend actuel : POST /api/v1/demandes-acces (publique, sans authentification).
// Proposition de contrat (multipart/form-data, clés en snake_case) à valider avec le backend :
//   client      : nom_complet, email, telephone, whatsapp?, pays, ville, profil_client
//   événement   : nom_evenement, type_evenement, date_evenement, heure_debut, heure_fin?,
//                 nom_lieu, ville_evenement, adresse_evenement, description_evenement?
//   invités     : nombre_invites_estime, nombre_invitations, type_invitations,
//                 accompagnateurs_autorises (bool), accompagnateurs_max?, ajout_invites_ulterieur (bool)
//   services    : services[] (codes), nombre_agents?, quantite_bracelets?, nombre_exemplaires_impression?
//   budget      : budget_estimatif?, besoins_particuliers?, instructions_complementaires?
//   fichier     : fichier_reference? (PDF/PNG/JPG, 10 Mo max) ; consentement (bool)
// Réponse attendue : 201 { data: { reference: "VLR-2026-0001" } }
export async function submitAccessRequest(
    values: AccessRequestValues,
    file: File | null,
): Promise<AccessRequestResult> {
    const form = new FormData();
    const add = (key: string, value: string | boolean | number | undefined) => {
        if (value === undefined || value === "") return;
        form.append(key, typeof value === "boolean" ? (value ? "1" : "0") : String(value));
    };

    add("nom_complet", values.clientName.trim());
    add("email", values.clientEmail.trim());
    add("telephone", values.clientPhone.trim());
    add("whatsapp", values.clientWhatsapp.trim());
    add("pays", values.clientCountry.trim());
    add("ville", values.clientCity.trim());
    add("profil_client", values.clientProfile);

    add("nom_evenement", values.eventName.trim());
    add("type_evenement", values.eventType);
    add("date_evenement", values.eventDate);
    add("heure_debut", values.eventStart);
    add("heure_fin", values.eventEnd);
    add("nom_lieu", values.eventVenue.trim());
    add("ville_evenement", values.eventCity.trim());
    add("adresse_evenement", values.eventAddress.trim());
    add("description_evenement", values.eventDescription.trim());

    add("nombre_invites_estime", values.guestTotal.trim());
    add("nombre_invitations", values.invitationCount.trim());
    add("type_invitations", values.invitationType);
    add("accompagnateurs_autorises", values.companionsAllowed === "yes");
    if (values.companionsAllowed === "yes") add("accompagnateurs_max", values.companionsMax.trim());
    add("ajout_invites_ulterieur", values.addGuestsLater);

    values.services.forEach((code) => form.append("services[]", code));
    if (values.services.includes("AGENTS_CONTROLE")) add("nombre_agents", values.agentsCount.trim());
    if (values.services.includes("BRACELETS")) add("quantite_bracelets", values.wristbandsQty.trim());
    if (values.services.includes("IMPRESSION_PHYSIQUE")) {
        add("nombre_exemplaires_impression", values.printCopies.trim());
    }

    add("budget_estimatif", values.budgetEstimate.trim());
    add("besoins_particuliers", values.specialNeeds.trim());
    add("instructions_complementaires", values.extraInstructions.trim());
    if (file) form.append("fichier_reference", file);
    add("consentement", values.consent);

    const { data } = await apiClient.post<{ data?: { reference?: string }; reference?: string }>(
        "/demandes-acces",
        form,
    );
    return {
        reference: data?.data?.reference ?? data?.reference,
        eventName: values.eventName.trim(),
        clientName: values.clientName.trim(),
    };
}
