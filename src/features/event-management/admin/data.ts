import { assignmentName } from "@/features/agent-services/components/activity";
import { fetchPayments, type Account, type Payment } from "@/features/commercial/admin/data";
import { apiClient } from "@/lib/api/client";
import { fetchAll, getEventDashboard } from "../api";
import { parseEventDate } from "../dates";
import { DEFAULT_PLACES, guestName, shortCode } from "../tickets";
import type { Evenement, EventDashboardData, Invitation, Organisation, Ticket } from "../types";

// Fiche événement de l'administrateur, composée à partir des routes existantes.

export type SheetEvent = Evenement & { description: string | null; created_at: string };
export type Organiser = Organisation & {
  telephone: string | null;
  email: string | null;
  utilisateur_responsable_id: number;
  responsable?: { nom: string; prenom: string | null };
};
type SheetInvitation = Invitation & { date_creation: string | null; created_at: string; statut: string; date_reponse: string | null };
type Audit = { id: number; entite_type: string; entite_id: number; description: string | null; created_at: string };
type Contact = Account & { telephone: string | null };

export type Answer = "CONFIRME" | "DECLINE" | "ATTENTE";
export type TicketState = "VALIDE" | "UTILISE" | "ANNULE" | "EXPIRE" | "AUCUN";

export type InvitationRow = {
  id: number;
  reference: string;
  guest: string;
  type: string;
  created: Date;
  sent: Date | null;
  answer: Answer;
  answered: Date | null;
  ticket: TicketState;
  places: number;
  scans: number;
};

export type Sheet = Omit<EventDashboardData, "event"> & {
  event: SheetEvent;
  organiser: Organiser | null;
  contact: Contact | null;
  payments: (Payment & { date_paiement: string | null })[];
  audit: Audit[];
  rows: InvitationRow[];
  agents: { id: number; name: string; status: string }[];
};

function ticketState(invitation: SheetInvitation, ticket?: Ticket): TicketState {
  if (ticket?.statut === "ANNULE" || invitation.statut === "ANNULEE") return "ANNULE";
  if (!ticket) return "AUCUN";
  return ticket.statut === "VALIDE" || ticket.statut === "UTILISE" ? ticket.statut : "EXPIRE";
}

export async function loadSheet(id: string): Promise<Sheet> {
  // En premier : un événement introuvable évite les autres appels.
  const data = await getEventDashboard(id);
  const event = data.event as SheetEvent;
  const [payments, organiser, audit] = await Promise.all([
    fetchPayments() as Promise<Sheet["payments"]>,
    apiClient.get<{ data: Organiser }>(`/organisations/${event.organisation_id}`).then((r) => r.data.data, () => null),
    fetchAll<Audit>("/historique-actions?module=DROITS").catch(() => []),
  ]);
  // La liste fonctionne aussi avec un backend sans le correctif de /users/{id}.
  const contact = organiser
    ? await fetchAll<Contact>("/users").then((users) => users.find((u) => u.id === organiser.utilisateur_responsable_id) ?? null, () => null)
    : null;

  // Les listes de l'API vont du plus récent au plus ancien : on garde le dernier billet.
  const tickets = new Map<number, Ticket>();
  for (const ticket of data.tickets) if (!tickets.has(ticket.invitation_id)) tickets.set(ticket.invitation_id, ticket);
  const guests = new Map(data.guests.map((guest) => [guest.id, guestName(guest)]));
  const scans = new Map<number, number>();
  for (const scan of data.scans) if (scan.billet_id) scans.set(scan.billet_id, (scans.get(scan.billet_id) ?? 0) + 1);

  const rows = (data.invitations as SheetInvitation[]).map((invitation): InvitationRow => {
    const ticket = tickets.get(invitation.id);
    const type = ticket?.type_billet ?? invitation.type_invitation;
    return {
      id: invitation.id,
      reference: ticket ? shortCode(ticket) : invitation.reference,
      guest: ticket?.invite_id ? (guests.get(ticket.invite_id) ?? "") : "",
      type,
      created: new Date(invitation.date_creation ?? invitation.created_at),
      sent: invitation.date_envoi ? new Date(invitation.date_envoi) : null,
      answer: invitation.reponse_rsvp ?? "ATTENTE",
      answered: invitation.date_reponse ? new Date(invitation.date_reponse) : null,
      ticket: ticketState(invitation, ticket),
      places: invitation.personnalisation?.places ?? DEFAULT_PLACES[type] ?? 1,
      scans: ticket ? (scans.get(ticket.id) ?? 0) : 0,
    };
  });

  const orderIds = new Set(data.orders.map((order) => order.id));
  return {
    ...data,
    event,
    organiser,
    contact,
    payments: payments.filter((p) => p.commande_id !== null && orderIds.has(p.commande_id) && p.statut === "PAYE"),
    audit: audit.filter((a) => a.entite_type === "evenement" && a.entite_id === event.id),
    rows,
    agents: data.assignments.map((a) => ({ id: a.id, name: assignmentName(a, "—"), status: a.statut })),
  };
}

export function indicators({ rows, tickets, scans }: Sheet) {
  const live = rows.filter((row) => row.ticket !== "ANNULE");
  const count = <T,>(items: T[], test: (item: T) => boolean) => items.filter(test).length;
  const yes = count(live, (r) => r.answer === "CONFIRME");
  const no = count(live, (r) => r.answer === "DECLINE");
  const used = count(tickets, (t) => t.statut === "UTILISE");
  const active = count(tickets, (t) => t.statut === "VALIDE");
  return {
    generated: live.length,
    sent: count(live, (r) => Boolean(r.sent)),
    yes,
    no,
    waiting: live.length - yes - no,
    active,
    used,
    entries: count(scans, (s) => s.resultat === "ACCEPTE"),
    reused: count(scans, (s) => s.resultat === "DEJA_UTILISE"),
    refused: count(scans, (s) => s.resultat === "INVALIDE" || s.resultat === "EXPIRE"),
  };
}

export type ActivityEntry =
  | { at: Date; kind: "created" }
  | { at: Date; kind: "order" | "payment"; label: string }
  | { at: Date; kind: "generated" | "sent"; count: number }
  | { at: Date; kind: "answer"; label: string; accepted: boolean }
  | { at: Date; kind: "agents"; count: number }
  | { at: Date; kind: "audit"; label: string };

// Il n'existe pas de journal complet : la chronologie est déduite des dates enregistrées.
export function activity(sheet: Sheet, limit = 8): ActivityEntry[] {
  const entries: ActivityEntry[] = [{ at: new Date(sheet.event.created_at), kind: "created" }];
  const perDay = (kind: "generated" | "sent", dates: (Date | null)[]) => {
    const days = new Map<string, { at: Date; kind: typeof kind; count: number }>();
    for (const at of dates) {
      if (!at) continue;
      const day = days.get(at.toDateString()) ?? { at, kind, count: 0 };
      day.count += 1;
      if (at > day.at) day.at = at;
      days.set(at.toDateString(), day);
    }
    entries.push(...days.values());
  };
  perDay("generated", sheet.rows.map((r) => r.created));
  perDay("sent", sheet.rows.map((r) => r.sent));
  for (const order of sheet.orders) entries.push({ at: new Date(order.date_commande), kind: "order", label: order.pack?.nom ?? order.reference });
  for (const p of sheet.payments) if (p.date_paiement) entries.push({ at: new Date(p.date_paiement), kind: "payment", label: p.methode });
  for (const r of sheet.rows) if (r.answered && r.answer !== "ATTENTE") entries.push({ at: r.answered, kind: "answer", label: r.guest || r.reference, accepted: r.answer === "CONFIRME" });
  for (const a of sheet.agentRequests) if (a.created_at) entries.push({ at: new Date(a.created_at), kind: "agents", count: a.nombre_agents });
  for (const a of sheet.audit) entries.push({ at: new Date(a.created_at), kind: "audit", label: a.description ?? "" });
  return entries.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, limit);
}

/** Jours restants avant le début (0 le jour même ou après). */
export const daysLeft = (event: Evenement, now = new Date()) =>
  Math.max(0, Math.ceil((parseEventDate(event.date_debut).getTime() - now.getTime()) / 86_400_000));
