import type { Locale } from "@/i18n/config";

/** Contenu de `modeles_invitations.configuration`, recopié dans chaque invitation. */
export type TemplateConfig = {
  composant: string;
  version: number;
  categorie: string;
  reglages: Record<string, string>;
  fonctions: string[];
};

export type ModelStatus = "BROUILLON" | "ACTIF" | "INACTIF" | "ARCHIVE";

/** Version d'un modèle importé (ZIP) : ce qu'il faut pour l'afficher. */
export type ImportedVersion = {
  id?: number;
  numero: number;
  cle: string;
  entree: string;
  miniature: string | null;
  type: "INTERACTIVE" | "ANIMEE" | "CLASSIQUE";
  fonctions: string[];
};

export const IMPORTED = "importe";
export const isImported = (config: Partial<TemplateConfig> | null | undefined) => config?.composant === IMPORTED;
export const fileUrl = (version: ImportedVersion, path: string) =>
  `/modeles/${version.cle}/${path.split("/").map(encodeURIComponent).join("/")}`;

export type ModelRecord = {
  id: number;
  nom: string;
  description: string | null;
  statut: ModelStatus;
  configuration: TemplateConfig | null;
  /** Vide : disponible avec toute commande payée. */
  pack_ids?: number[];
  invitations_count?: number;
  version_publiee?: ImportedVersion | null;
  /** Réservée à l'administrateur. */
  derniere_version?: ImportedVersion | null;
};

export type Rsvp = "CONFIRME" | "DECLINE";

/** Données d'un billet, identiques pour tous les modèles. */
export type InvitationData = {
  titre: string;
  celebres: string;
  message: string;
  eventType: string;
  dateDebut: string;
  dateFin: string | null;
  /** Texte de date saisi par l'organisateur ; vide = date de l'événement. */
  dateAffichee: string;
  lieu: string;
  adresse: string;
  invite: string;
  places: number;
  /** Contenu du QR code : le code unique du billet, lu par l'espace Agent. */
  code: string;
  reference: string;
  statutBillet: string;
  statutEvenement: string;
};

export type TemplateProps = {
  data: InvitationData;
  lang: Locale;
  settings: Record<string, string>;
  features: string[];
  rsvp: Rsvp | null;
  /** Absent en aperçu : la réponse n'est alors pas enregistrée. */
  onRespond?: (answer: Rsvp) => Promise<void>;
};
