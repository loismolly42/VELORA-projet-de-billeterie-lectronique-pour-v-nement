import { apiClient } from "@/lib/api/client";
import type { PublicSettings } from "../types";

export type Rules = {
  places_par_type: Record<"STANDARD" | "COUPLE" | "FAMILLE", number>;
  places_maximum: number;
  mot_de_passe_minimum: number;
  connexions_par_minute: number;
  inscriptions_par_minute: number;
  invitation_publique_par_minute: number;
  modele_archive_max_mo: number;
  modele_decompresse_max_mo: number;
  modele_fichiers_max: number;
};
export type Category = { code: "UTILISATEURS" | "COMMERCIAL" | "EVENEMENTS" | "INVITATIONS"; active: boolean };
export type JournalEntry = {
  id: number;
  module: string;
  action: string;
  description: string | null;
  administrateur?: string | null;
  created_at: string;
};
export type EditableSettings = Partial<Omit<PublicSettings, "conditions_mises_a_jour_le">>;

const data = <T>(request: Promise<{ data: { data: T } }>) => request.then((response) => response.data.data);

export const getSettings = () => data<PublicSettings>(apiClient.get("/public/parametres"));
export const saveSettings = (input: EditableSettings) => data<PublicSettings>(apiClient.put("/parametres", input));
export const getRules = () => data<Rules>(apiClient.get("/parametres/regles"));
export const getPreferences = () => data<{ categories: Category[] }>(apiClient.get("/notifications/preferences"));
export const savePreferences = (desactivees: string[]) =>
  data<{ categories: Category[] }>(apiClient.put("/notifications/preferences", { desactivees }));
export const getSessions = () => data<{ autres_sessions: number }>(apiClient.get("/sessions"));
export const closeOtherSessions = () => apiClient.post("/sessions/deconnecter-autres");
export const changePassword = (input: { mot_de_passe_actuel: string; password: string; password_confirmation: string }) =>
  apiClient.put("/mot-de-passe", input);
export const getJournal = (page: number, module: string) =>
  apiClient
    .get<{ data: JournalEntry[]; meta: { current_page: number; last_page: number; total: number } }>("/historique-actions", {
      params: { page, per_page: 15, ...(module ? { module } : {}) },
    })
    .then((response) => response.data);
