import { assignmentName, assignmentUserId } from "@/features/agent-services/components/activity";
import { fetchAll } from "@/features/event-management/api";
import { isCancelled, parseEventDate } from "@/features/event-management/dates";
import { guestName, shortCode } from "@/features/event-management/tickets";
import type { Assignment, Evenement, Guest, Organisation, Scan, Ticket } from "@/features/event-management/types";

// Contrôle global : l'administrateur voit les billets et les journaux de tous les événements.

export type ControlTicket = {
  ticket: Ticket;
  reference: string;
  guest: string;
  event: Evenement | null;
  organisation: string;
  /** Événement terminé ou annulé : on n'y consomme plus de billet. */
  closed: boolean;
  /** Date de validité dépassée ; le serveur le constate au scan. */
  expired: boolean;
};

export type Check = {
  id: number;
  billetId: number | null;
  reference: string;
  guest: string;
  type: string;
  eventId: number;
  event: string;
  organisation: string;
  at: Date;
  result: string;
  /** Nom de l'agent ; vide pour un contrôle fait par un administrateur. */
  agent: string | null;
  device: string | null;
};

export type ControlData = { tickets: ControlTicket[]; checks: Check[] };

export async function loadControl(): Promise<ControlData> {
  const [tickets, guests, events, organisations, scans, assignments] = await Promise.all([
    fetchAll<Ticket>("/billets"),
    fetchAll<Guest>("/invites"),
    fetchAll<Evenement>("/evenements"),
    fetchAll<Organisation>("/organisations"),
    fetchAll<Scan>("/journaux-scans"),
    fetchAll<Assignment>("/affectations-agents"),
  ]);
  const guestById = new Map(guests.map((guest) => [guest.id, guestName(guest)]));
  const eventById = new Map(events.map((event) => [event.id, event]));
  const organisationById = new Map(organisations.map((organisation) => [organisation.id, organisation.nom]));
  const agents = new Map(assignments.map((a) => [assignmentUserId(a), assignmentName(a, "")]));
  const organiser = (event?: Evenement) => (event ? (organisationById.get(event.organisation_id) ?? "—") : "—");

  const controlTickets = tickets.map((ticket): ControlTicket => {
    const event = ticket.invitation ? eventById.get(ticket.invitation.evenement_id) : undefined;
    return {
      ticket,
      reference: shortCode(ticket),
      guest: ticket.invite_id ? (guestById.get(ticket.invite_id) ?? "") : "",
      event: event ?? null,
      organisation: organiser(event),
      closed: !!event && (event.statut === "TERMINEE" || isCancelled(event)),
      expired: !!ticket.date_expiration && new Date(ticket.date_expiration).getTime() < Date.now(),
    };
  });
  const ticketById = new Map(controlTickets.map((item) => [item.ticket.id, item]));

  const checks = scans.map((scan): Check => {
    const item = scan.billet_id ? ticketById.get(scan.billet_id) : undefined;
    const event = eventById.get(scan.evenement_id);
    const userId = scan.agent?.utilisateur_id ?? null;
    return {
      id: scan.id,
      billetId: scan.billet_id,
      reference: item?.reference ?? (scan.billet?.code_unique ? shortCode({ code_unique: scan.billet.code_unique }) : "—"),
      guest: item?.guest ?? "",
      type: item?.ticket.type_billet ?? "",
      eventId: scan.evenement_id,
      event: event?.nom ?? "—",
      organisation: organiser(event),
      at: new Date(scan.date_heure_scan),
      result: scan.resultat,
      agent: userId ? (agents.get(userId) ?? "") : null,
      device: scan.appareil,
    };
  });

  return { tickets: controlTickets, checks: checks.sort((a, b) => b.at.getTime() - a.at.getTime()) };
}

export const eventStart = (event: Evenement) => parseEventDate(event.date_debut);

export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
