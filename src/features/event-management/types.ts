// Formats renvoyés par l'API Laravel (EvenementResource, OrganisationResource, InviteResource).

export type Organisation = {
  id: number;
  nom: string;
};

export type Evenement = {
  id: number;
  nom: string;
  type_evenement: string;
  date_debut: string;
  date_fin: string | null;
  lieu: string;
  statut: string;
  organisation_id: number;
  adresse?: string | null;
};

export type EventWithGuests = Evenement & { guestCount: number };

export type EventPhase = "draft" | "upcoming" | "ongoing" | "finished" | "cancelled";

export type NewEvent = {
  organisation_id: number;
  nom: string;
  type_evenement: string;
  date_debut: string;
  date_fin?: string;
  lieu: string;
  adresse?: string;
};

export type EventDashboardData = {
  event: Evenement;
  events: Evenement[];
  organisations: Organisation[];
  guests: { id: number; nom: string; prenom: string | null }[];
  invitations: { id: number; date_envoi: string | null }[];
  tickets: { id: number; statut: string; invite_id: number | null }[];
  orderedQuota: number;
  activeAgents: number;
  scans: { id: number; resultat: string; date_heure_scan: string; billet_id: number | null }[];
};
