import type { ModelRecord, Rsvp, TemplateConfig, ImportedVersion } from "@/features/invitation-templates/types";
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

export type Guest = { id: number; nom: string; prenom: string | null; email: string | null; telephone: string | null; evenement_id: number };

/** Contenu libre de `invitations.personnalisation` : design du billet et nombre de places. */
export type TicketDesign = {
  theme: "imperial" | "nocturne" | "lounge";
  titre: string;
  celebres?: string;
  message: string;
  date_affichee: string;
  lieu_affiche: string;
  afficher_invite: boolean;
};
export type Personalisation = Partial<TicketDesign> & { places?: number };

export type Invitation = {
  id: number;
  evenement_id: number;
  reference: string;
  type_invitation: string;
  canal_envoi: string | null;
  date_envoi: string | null;
  modele_id: number | null;
  configuration_snapshot: TemplateConfig | null;
  modele_version?: ImportedVersion | null;
  jeton_acces?: string | null;
  reponse_rsvp: Rsvp | null;
  personnalisation: Personalisation | null;
  updated_at: string;
};

export type Ticket = {
  id: number;
  code_unique: string;
  type_billet: string;
  statut: string;
  invitation_id: number;
  invite_id: number | null;
  date_utilisation: string | null;
  date_expiration?: string | null;
  invitation?: { evenement_id: number };
};

type Person = { id: number; nom: string; prenom: string | null; email: string };

export type Assignment = {
  id: number;
  evenement_id: number;
  utilisateur_id: number | null;
  statut: string;
  date_affectation: string | null;
  motif_refus: string | null;
  utilisateur?: Person | null;
  agent?: { utilisateur_id: number | null; user: Person | null } | null;
};

export type AgentRequest = {
  id: number;
  evenement_id: number;
  nombre_agents: number;
  date_debut: string;
  date_fin: string;
  lieu_mission: string;
  statut: string;
  montant?: string | null;
  devise?: string | null;
  created_at?: string;
};

export type Scan = {
  id: number;
  evenement_id: number;
  resultat: string;
  date_heure_scan: string;
  billet_id: number | null;
  appareil: string | null;
  billet?: { code_unique: string } | null;
  agent?: { utilisateur_id: number | null } | null;
};

export type Pack = {
  id: number;
  nom: string;
  description: string | null;
  quota_invitations: number;
  nb_agents_autorises: number;
  prix: string;
  devise: string;
  statut: string;
};

export type Order = {
  id: number;
  reference: string;
  evenement_id: number;
  pack_id: number | null;
  type_commande: string;
  quota_invitations: number;
  nb_agents_autorises: number;
  montant: string;
  devise: string;
  statut: string;
  date_commande: string;
  pack?: Pack | null;
};

/** Droits de l'événement, calculés par le serveur à partir des commandes payées. */
export type Rights = {
  commande_payee: boolean;
  quota_personnes: number;
  personnes_utilisees: number;
  personnes_restantes: number;
  agents_autorises: number;
  agents_utilises: number;
  agents_restants: number;
  modeles_verrouilles: number[];
};

export type EventDashboardData = {
  rights: Rights;
  event: Evenement;
  events: Evenement[];
  organisations: Organisation[];
  guests: Guest[];
  /** Modèles de billets visibles par le compte connecté. */
  models: ModelRecord[];
  invitations: Invitation[];
  tickets: Ticket[];
  orders: Order[];
  activeAgents: number;
  assignments: Assignment[];
  agentRequests: AgentRequest[];
  scans: Scan[];
};
