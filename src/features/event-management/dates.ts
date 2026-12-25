import type { Evenement, EventPhase } from "./types";

// Les dates sont saisies et stockées comme l'heure affichée sur place. On ignore
// donc le suffixe de fuseau ajouté par Laravel pour éviter un décalage d'une heure.
export function parseEventDate(value: string): Date {
  return new Date(value.slice(0, 16).replace(" ", "T"));
}

export function getPhase(event: Evenement, now = new Date()): EventPhase {
  if (event.statut === "ANNULE") return "cancelled";

  const start = parseEventDate(event.date_debut);
  // Sans date de fin, l'événement est considéré en cours jusqu'à la fin de la journée.
  const end = event.date_fin
    ? parseEventDate(event.date_fin)
    : new Date(start.getFullYear(), start.getMonth(), start.getDate(), 23, 59, 59);

  if (event.statut === "TERMINEE" || now > end) return "finished";
  if (event.statut === "BROUILLON") return "draft";
  return now < start ? "upcoming" : "ongoing";
}
