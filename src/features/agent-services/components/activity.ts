import { guestName, shortCode } from "@/features/event-management/tickets";
import type { Assignment, EventDashboardData, Scan } from "@/features/event-management/types";

export const assignmentUserId = (a: Assignment) => a.utilisateur_id ?? a.agent?.utilisateur_id ?? null;

export function assignmentName(a: Assignment, fallback: string): string {
  const person = a.utilisateur ?? a.agent?.user;
  return person ? guestName(person) : fallback;
}

/** Relie chaque scan au billet, à l'invité et à l'agent. */
export function describeScans(data: EventDashboardData, labels: { unknown: string; unattributed: string }) {
  const tickets = new Map(data.tickets.map((ticket) => [ticket.id, ticket]));
  const guests = new Map(data.guests.map((guest) => [guest.id, guest]));
  const agents = new Map(data.assignments.map((a) => [assignmentUserId(a), assignmentName(a, labels.unknown)]));

  return [...data.scans]
    .sort((a, b) => b.date_heure_scan.localeCompare(a.date_heure_scan))
    .map((scan: Scan) => {
      const ticket = scan.billet_id ? tickets.get(scan.billet_id) : undefined;
      const guest = ticket?.invite_id ? guests.get(ticket.invite_id) : undefined;
      const userId = scan.agent?.utilisateur_id ?? null;
      return {
        scan,
        ticket,
        userId,
        guest: guest ? guestName(guest) : null,
        code: ticket ? shortCode(ticket) : scan.billet?.code_unique ? shortCode({ code_unique: scan.billet.code_unique }) : "—",
        agent: userId ? (agents.get(userId) ?? labels.unknown) : labels.unattributed,
      };
    });
}
