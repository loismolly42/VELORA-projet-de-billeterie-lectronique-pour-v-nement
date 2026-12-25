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

/** Design en vigueur : celui enregistré le plus récemment, sinon les informations de l'événement. */
export function currentDesign(data: EventDashboardData, locale: string): TicketDesign {
  const saved: Personalisation | undefined = data.invitations
    .filter((i) => i.personnalisation?.theme)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0]?.personnalisation ?? undefined;
  const start = parseEventDate(data.event.date_debut);
  const when = `${start.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • ${start.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`;
  const theme = saved?.theme
    ?? (data.event.type_evenement === "ANNIVERSAIRE" ? "nocturne" : data.event.type_evenement === "SOIREE_PRIVEE" ? "lounge" : "imperial");

  return {
    theme,
    titre: saved?.titre ?? data.event.nom,
    message: saved?.message ?? "",
    date_affichee: saved?.date_affichee ?? when,
    lieu_affiche: saved?.lieu_affiche ?? data.event.lieu,
    afficher_invite: saved?.afficher_invite ?? true,
  };
}
