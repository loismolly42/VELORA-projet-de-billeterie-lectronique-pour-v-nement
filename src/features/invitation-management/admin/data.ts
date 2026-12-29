import { fetchAll } from "@/features/event-management/api";
import { guestName, shortCode } from "@/features/event-management/tickets";
import type { Evenement, Guest, Invitation, Organisation, Ticket } from "@/features/event-management/types";

// Vue d'ensemble des invitations de tous les événements, à partir des routes
// existantes (l'administrateur y voit toutes les données).

export type Answer = "CONFIRME" | "DECLINE" | "ATTENTE";
export type TicketState = "VALIDE" | "UTILISE" | "ANNULE" | "INVALIDE" | "AUCUN";

export type Row = {
  id: number;
  reference: string;
  /** Contenu du QR code, absent sans billet. */
  code: string | null;
  guest: string;
  eventId: number;
  event: string;
  organisationId: number | null;
  organisation: string;
  type: string;
  nominative: boolean;
  channel: string | null;
  created: Date;
  sent: Date | null;
  answer: Answer;
  answered: Date | null;
  ticket: TicketState;
};

type FullInvitation = Invitation & { date_creation: string | null; created_at: string; statut: string; date_reponse: string | null };

const date = (value: string | null | undefined) => (value ? new Date(value) : null);

function ticketState(invitation: FullInvitation, ticket?: Ticket): TicketState {
  if (ticket?.statut === "ANNULE" || invitation.statut === "ANNULEE") return "ANNULE";
  if (!ticket) return "AUCUN";
  return ticket.statut === "VALIDE" || ticket.statut === "UTILISE" ? ticket.statut : "INVALIDE";
}

export async function loadRows(): Promise<Row[]> {
  const [invitations, tickets, guests, events, organisations] = await Promise.all([
    fetchAll<FullInvitation>("/invitations"),
    fetchAll<Ticket>("/billets"),
    fetchAll<Guest>("/invites"),
    fetchAll<Evenement>("/evenements"),
    fetchAll<Organisation>("/organisations"),
  ]);
  // L'API liste du plus récent au plus ancien : on garde le billet le plus récent.
  const byInvitation = new Map<number, Ticket>();
  for (const ticket of tickets) if (!byInvitation.has(ticket.invitation_id)) byInvitation.set(ticket.invitation_id, ticket);
  const guestById = new Map(guests.map((guest) => [guest.id, guest]));
  const eventById = new Map(events.map((event) => [event.id, event]));
  const organisationById = new Map(organisations.map((organisation) => [organisation.id, organisation]));

  return invitations.map((invitation) => {
    const ticket = byInvitation.get(invitation.id);
    const guest = ticket?.invite_id ? guestById.get(ticket.invite_id) : undefined;
    const event = eventById.get(invitation.evenement_id);
    const organisation = event ? organisationById.get(event.organisation_id) : undefined;
    return {
      id: invitation.id,
      reference: ticket ? shortCode(ticket) : invitation.reference,
      code: ticket?.code_unique ?? null,
      guest: guest ? guestName(guest) : "",
      eventId: invitation.evenement_id,
      event: event?.nom ?? "—",
      organisationId: organisation?.id ?? null,
      organisation: organisation?.nom ?? "—",
      type: ticket?.type_billet ?? invitation.type_invitation,
      nominative: Boolean(ticket?.invite_id),
      channel: invitation.canal_envoi,
      created: date(invitation.date_creation) ?? new Date(invitation.created_at),
      sent: date(invitation.date_envoi),
      answer: invitation.reponse_rsvp ?? "ATTENTE",
      answered: date(invitation.date_reponse),
      ticket: ticketState(invitation, ticket),
    };
  });
}

export type Summary = { generated: number; sent: number; active: number; cancelled: number; reached: number; yes: number; no: number; waiting: number; rate: number | null };

export function summarize(rows: Row[]): Summary {
  // Une réponse prouve que l'invitation est arrivée, même sans envoi enregistré.
  const reached = rows.filter((row) => row.sent || row.answer !== "ATTENTE");
  const yes = reached.filter((row) => row.answer === "CONFIRME").length;
  const no = reached.filter((row) => row.answer === "DECLINE").length;
  return {
    generated: rows.length,
    sent: rows.filter((row) => row.sent).length,
    active: rows.filter((row) => row.ticket === "VALIDE").length,
    cancelled: rows.filter((row) => row.ticket === "ANNULE").length,
    reached: reached.length,
    yes,
    no,
    waiting: reached.length - yes - no,
    rate: reached.length ? ((yes + no) / reached.length) * 100 : null,
  };
}

/** Lignes créées dans la période, et dans la période précédente de même durée. */
export function byPeriod(rows: Row[], days: number, now = Date.now()) {
  if (!days) return { current: rows, previous: null };
  const span = days * 86_400_000;
  return {
    current: rows.filter((row) => row.created.getTime() > now - span),
    previous: rows.filter((row) => row.created.getTime() <= now - span && row.created.getTime() > now - 2 * span),
  };
}

/** Générées et distribuées par mois, sur les six derniers mois. */
export function monthly(rows: Row[], locale: string, now = new Date()) {
  const key = (value: Date) => value.getFullYear() * 12 + value.getMonth();
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      label: month.toLocaleDateString(locale, { month: "short" }),
      generated: rows.filter((row) => key(row.created) === key(month)).length,
      sent: rows.filter((row) => row.sent && key(row.sent) === key(month)).length,
    };
  });
}
