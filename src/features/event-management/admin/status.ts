import { getPhase } from "../dates";
import type { Evenement, EventPhase } from "../types";

/**
 * Statut affiché à l'administrateur. Le serveur laisse les événements en
 * « BROUILLON » : la phase vient donc des dates, et un événement futur reste
 * « En attente » (draft) tant qu'aucune commande n'est payée.
 */
export function adminPhase(event: Evenement, paid: boolean): EventPhase {
  const phase = getPhase(event.statut === "BROUILLON" ? { ...event, statut: "ACTIF" } : event);
  return phase === "upcoming" && !paid ? "draft" : phase;
}
