// Demande d'accès organisateur. Les codes ci-dessous sont envoyés à l'API
// (module Commercial) ; leurs libellés se trouvent dans le dictionnaire.

export const REFERRAL_SOURCES = [
    "INSTAGRAM",
    "FACEBOOK",
    "TIKTOK",
    "RECOMMANDATION",
    "GOOGLE",
    "EVENEMENT_VELORA",
    "AUTRE",
] as const;

export const EVENT_TYPES = [
    "MARIAGE",
    "ANNIVERSAIRE",
    "SOIREE_PRIVEE",
    "FIANCAILLES",
    "EVENEMENT_FAMILIAL",
    "GALA_RECEPTION",
    "AUTRE",
] as const;

export const EVENT_DURATIONS = ["UNE_JOURNEE", "PLUSIEURS_JOURS"] as const;

export const SERVICE_CODES = [
    "INVITATIONS_NUMERIQUES",
    "INVITATIONS_NOMINATIVES",
    "BILLETS_QR",
    "DISTRIBUTION_WHATSAPP",
    "DISTRIBUTION_SMS",
    "DISTRIBUTION_EMAIL",
    "GESTION_RSVP",
    "CONTROLE_ACCES",
    "AGENTS_CONTROLE",
    "IMPRESSION_INVITATIONS",
    "BRACELETS",
] as const;

export const BUDGET_CODES = [
    "NON_PRECISE",
    "MOINS_250K",
    "DE_250K_A_500K",
    "DE_500K_A_1M",
    "PLUS_1M",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
export type EventDuration = (typeof EVENT_DURATIONS)[number];
export type ServiceCode = (typeof SERVICE_CODES)[number];

// Réponse conservée le temps d'afficher la page de confirmation.
export type AccessRequestResult = {
    reference?: string;
    eventName?: string;
    clientName?: string;
};
