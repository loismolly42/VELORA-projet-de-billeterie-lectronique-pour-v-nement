import { parseEventDate } from "@/features/event-management/dates";
import type { Locale } from "@/i18n/config";
import type { InvitationData } from "./types";

type EventLike = {
  nom: string; type_evenement: string; date_debut: string; date_fin?: string | null;
  lieu: string; adresse?: string | null; statut: string;
};
type DesignLike = { titre?: string; celebres?: string; message?: string; date_affichee?: string; lieu_affiche?: string; afficher_invite?: boolean; places?: number };

export function buildData(event: EventLike, design: DesignLike, guest: string, code: string, statutBillet: string): InvitationData {
  return {
    titre: design.titre || event.nom,
    celebres: design.celebres ?? "",
    message: design.message ?? "",
    eventType: event.type_evenement,
    dateDebut: event.date_debut,
    dateFin: event.date_fin ?? null,
    dateAffichee: design.date_affichee ?? "",
    lieu: design.lieu_affiche || event.lieu,
    adresse: event.adresse ?? "",
    invite: design.afficher_invite === false ? "" : guest,
    places: design.places ?? 1,
    code,
    reference: `VLR-${code.replace(/-/g, "").slice(0, 8).toUpperCase()}`,
    statutBillet,
    statutEvenement: event.statut,
  };
}

/** Exemple utilisé par l'aperçu de l'administrateur. */
export const sampleData: InvitationData = buildData(
  { nom: "Mariage de Marie et Daniel", type_evenement: "MARIAGE", date_debut: "2027-03-20T15:00:00", lieu: "Jardin des Élégances, Douala", statut: "PUBLIE" },
  { celebres: "Marie & Daniel" }, "Jean Dupont", "00000128-0000-4000-8000-000000000000", "VALIDE",
);

export function formatWhen(data: InvitationData, lang: Locale): { date: string; time: string } {
  const start = parseEventDate(data.dateDebut);
  const date = start.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const hours = String(start.getHours()).padStart(2, "0");
  const minutes = String(start.getMinutes()).padStart(2, "0");
  return {
    date: data.dateAffichee || date.charAt(0).toUpperCase() + date.slice(1),
    time: lang === "fr" ? `${hours}h${minutes}` : `${hours}:${minutes}`,
  };
}

/** Initiales du sceau : « Marie & Daniel » → M, D. */
export function initials(data: InvitationData): string[] {
  const names = (data.celebres || data.titre).split(/\s*(?:&|\+|\bet\b|\band\b)\s*/i).filter(Boolean);
  return names.slice(0, 2).map((name) => name.trim().charAt(0).toUpperCase());
}

/** Fichier .ics : heure « murale », sans fuseau, comme saisie par l'organisateur. */
export function downloadCalendar(data: InvitationData): void {
  const stamp = (date: Date) => {
    const two = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}T${two(date.getHours())}${two(date.getMinutes())}00`;
  };
  const start = parseEventDate(data.dateDebut);
  const end = data.dateFin ? parseEventDate(data.dateFin) : new Date(start.getTime() + 4 * 3600_000);
  const text = (value: string) => value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//VELORA//Invitation//FR", "BEGIN:VEVENT",
    `UID:${data.reference}@velora`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${text(data.celebres ? `${data.titre} — ${data.celebres}` : data.titre)}`,
    `LOCATION:${text([data.lieu, data.adresse].filter(Boolean).join(", "))}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "invitation.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export const mapUrl = (data: InvitationData) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([data.lieu, data.adresse].filter(Boolean).join(", "))}`;
