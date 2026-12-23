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
