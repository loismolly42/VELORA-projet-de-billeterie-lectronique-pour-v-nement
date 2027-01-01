import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";

// Notifications de l'administrateur connecté (routes /notifications).

export type Alert = {
  id: string;
  code: string;
  categorie: "UTILISATEURS" | "COMMERCIAL" | "EVENEMENTS" | "INVITATIONS";
  priorite: "CRITIQUE" | "IMPORTANTE" | "NORMALE";
  titre: string;
  message: string;
  entite: string;
  entite_type: string;
  entite_id: number | null;
  reference?: string;
  montant?: string;
  nombre?: number;
  lue: boolean;
  created_at: string;
};

export type Counters = { total: number; non_lues: number; importantes: number; aujourdhui: number };
export type AlertPage = { data: Alert[]; meta: { current_page: number; last_page: number; total: number; from: number | null; to: number | null }; compteurs: Counters };
export type Filters = { q: string; categorie: string; priorite: string; lue: string; periode: "" | "today" | "7" };

const midnight = (daysAgo = 0) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo).toISOString();
};

export async function fetchAlerts(filters: Filters, page: number, perPage = 10): Promise<AlertPage> {
  const { q, categorie, priorite, lue, periode } = filters;
  const { data } = await apiClient.get<AlertPage>("/notifications", {
    params: {
      page,
      per_page: perPage,
      // Minuit du navigateur : « aujourd'hui » suit le fuseau de la personne.
      debut_jour: midnight(),
      ...(q.trim() && { q: q.trim() }),
      ...(categorie && { categorie }),
      ...(priorite && { priorite }),
      ...(lue && { lue }),
      ...(periode && { depuis: midnight(periode === "today" ? 0 : 6) }),
    },
  });
  return data;
}

const CHANGED = "velora:notifications";
const announce = () => window.dispatchEvent(new Event(CHANGED));

export const setRead = (id: string, lue: boolean) => apiClient.patch(`/notifications/${id}`, { lue }).then(announce);
export const markRead = (ids?: string[]) => apiClient.post("/notifications/marquer-lues", ids ? { ids } : {}).then(announce);
export const removeAlert = (id: string) => apiClient.delete(`/notifications/${id}`).then(announce);

/** Nombre de non lues pour la cloche : à chaque changement de page, action ou minute. */
export function useUnreadCount(pathname: string): number {
  const [count, setCount] = useState(0);
  const load = useCallback(() => {
    // Sans réponse (backend pas encore à jour), la cloche reste sans compteur.
    fetchAlerts({ q: "", categorie: "", priorite: "", lue: "", periode: "" }, 1, 1).then((r) => setCount(r.compteurs?.non_lues ?? 0), () => setCount(0));
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 60_000);
    window.addEventListener(CHANGED, load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(CHANGED, load);
    };
  }, [load, pathname]);

  return count;
}
