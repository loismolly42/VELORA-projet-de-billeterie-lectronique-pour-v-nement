// Demande d'accès (parcours « Organisez votre événement avec VELORA »).
// Les codes ci-dessous sont envoyés à l'API ; leurs libellés sont dans le dictionnaire.

export const CLIENT_PROFILES = ["PARTICULIER", "ENTREPRISE", "AGENCE"] as const;

export const EVENT_TYPES = [
    "MARIAGE",
    "ANNIVERSAIRE",
    "SOIREE_PRIVEE",
    "FIANCAILLES",
    "EVENEMENT_FAMILIAL",
    "AUTRE",
] as const;

export const INVITATION_TYPES = ["NOMINATIVES", "NON_NOMINATIVES"] as const;

export const SERVICE_CODES = [
    "INVITATIONS_NUMERIQUES",
    "PERSONNALISATION_GRAPHIQUE",
    "DISTRIBUTION_WHATSAPP",
    "DISTRIBUTION_EMAIL",
    "GESTION_RSVP",
    "CONTROLE_ACCES_QR",
    "AGENTS_CONTROLE",
    "BRACELETS",
    "IMPRESSION_PHYSIQUE",
] as const;

export type ClientProfile = (typeof CLIENT_PROFILES)[number];
export type EventType = (typeof EVENT_TYPES)[number];
export type InvitationType = (typeof INVITATION_TYPES)[number];
export type ServiceCode = (typeof SERVICE_CODES)[number];

// Résultat conservé le temps d'afficher la page de confirmation.
export type AccessRequestResult = {
    reference?: string;
    eventName?: string;
    clientName?: string;
};

export const ACCESS_REQUEST_FILE_MAX_BYTES = 10 * 1024 * 1024;
export const ACCESS_REQUEST_FILE_TYPES = ["application/pdf", "image/png", "image/jpeg"];
