import type { ModelRecord } from "@/features/invitation-templates/types";
import { parseEventDate } from "./dates";
import type { EventDashboardData, Guest, Invitation, Personalisation, Ticket, TicketDesign } from "./types";

export const TICKET_TYPES = ["STANDARD", "COUPLE", "VIP", "FAMILLE"] as const;
export const DEFAULT_PLACES: Record<string, number> = { STANDARD: 1, COUPLE: 2, VIP: 1, FAMILLE: 4 };

export function guestName(guest: Pick<Guest, "nom" | "prenom">): string {
  return [guest.prenom, guest.nom].filter(Boolean).join(" ");
}

/** Identifiant court et lisible, dérivé du code unique du billet. */
export function shortCode(ticket: Pick<Ticket, "code_unique">): string {
  return `VLR-${ticket.code_unique.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export type GuestRow = { guest: Guest; ticket?: Ticket; invitation?: Invitation; places: number };

export function guestRows({ guests, tickets, invitations }: EventDashboardData): GuestRow[] {
  const byId = new Map(invitations.map((invitation) => [invitation.id, invitation]));
  const byGuest = new Map<number, Ticket>();
  // Le billet le plus récent de chaque invité (l'API liste du plus récent au plus ancien).
  for (const ticket of tickets) {
    if (ticket.invite_id && !byGuest.has(ticket.invite_id)) byGuest.set(ticket.invite_id, ticket);
  }
  return guests.map((guest) => {
    const ticket = byGuest.get(guest.id);
    const invitation = ticket && byId.get(ticket.invitation_id);
    const places = invitation?.personnalisation?.places ?? (ticket ? (DEFAULT_PLACES[ticket.type_billet] ?? 1) : 1);
    return { guest, ticket, invitation, places };
  });
}

const latest = (invitations: Invitation[]) => [...invitations].sort((a, b) => b.updated_at.localeCompare(a.updated_at));

export function defaultDate(data: EventDashboardData, locale: string): string {
  const start = parseEventDate(data.event.date_debut);
  return `${start.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • ${start.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`;
}

/** Modèle en vigueur : celui des invitations les plus récentes, sinon le premier publié. */
export function currentModel(data: EventDashboardData): ModelRecord | undefined {
  const used = latest(data.invitations).find((i) => i.modele_id)?.modele_id;
  // Un modèle réservé à un autre pack n'est jamais proposé par défaut.
  const usable = data.models.filter((m) => !data.rights.modeles_verrouilles.includes(m.id));
  const published = usable.filter((m) => m.statut === "ACTIF");
  // Invitations antérieures à la bibliothèque : le modèle classique de leur thème.
  const theme = latest(data.invitations).find((i) => i.personnalisation?.theme)?.personnalisation?.theme;
  return usable.find((m) => m.id === used)
    ?? (theme ? published.find((m) => m.configuration?.composant === "classique" && m.configuration.reglages.theme === theme) : undefined)
    ?? (theme ? undefined : published[0]);
}

/** Design en vigueur : celui enregistré le plus récemment, sinon les informations de l'événement. */
export function currentDesign(data: EventDashboardData, locale: string): TicketDesign {
  const saved: Personalisation | undefined = latest(data.invitations)
    .find((i) => i.personnalisation?.theme)?.personnalisation ?? undefined;
  const theme = saved?.theme
    ?? (data.event.type_evenement === "ANNIVERSAIRE" ? "nocturne" : data.event.type_evenement === "SOIREE_PRIVEE" ? "lounge" : "imperial");

  return {
    theme,
    titre: saved?.titre ?? data.event.nom,
    celebres: saved?.celebres ?? "",
    message: saved?.message ?? "",
    date_affichee: saved?.date_affichee || defaultDate(data, locale),
    lieu_affiche: saved?.lieu_affiche || data.event.lieu,
    afficher_invite: saved?.afficher_invite ?? true,
  };
}

/** Ce qu'on enregistre : une date ou un lieu non modifiés restent liés à l'événement. */
export function storedDesign(data: EventDashboardData, design: TicketDesign, locale: string): TicketDesign {
  return {
    ...design,
    date_affichee: design.date_affichee === defaultDate(data, locale) ? "" : design.date_affichee,
    lieu_affiche: design.lieu_affiche === data.event.lieu ? "" : design.lieu_affiche,
  };
}
