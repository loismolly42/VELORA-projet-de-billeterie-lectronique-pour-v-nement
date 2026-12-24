import { apiClient } from "@/lib/api/client";
import type { EventDashboardData, Evenement, EventWithGuests, NewEvent, Organisation } from "./types";

type Page<T> = { data: T[]; meta?: { last_page?: number } };

// L'API pagine toutes ses listes (100 éléments maximum par page) et n'offre pas
// encore de filtre ni de compteur : on parcourt donc toutes les pages.
export async function fetchAll<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const { data } = await apiClient.get<Page<T>>(path, { params: { page, per_page: 100 } });
    items.push(...data.data);
    lastPage = data.meta?.last_page ?? 1;
    page += 1;
  } while (page <= lastPage);
  return items;
}

export async function getOverview(): Promise<{
  events: EventWithGuests[];
  organisations: Organisation[];
}> {
  const [events, organisations, guests] = await Promise.all([
    fetchAll<Evenement>("/evenements"),
    fetchAll<Organisation>("/organisations"),
    fetchAll<{ evenement_id: number }>("/invites"),
  ]);

  const counts = new Map<number, number>();
  for (const guest of guests) {
    counts.set(guest.evenement_id, (counts.get(guest.evenement_id) ?? 0) + 1);
  }

  return {
    events: events.map((event) => ({ ...event, guestCount: counts.get(event.id) ?? 0 })),
    organisations,
  };
}

export async function createOrganisation(nom: string): Promise<Organisation> {
  const { data } = await apiClient.post<{ data: Organisation }>("/organisations", { nom });
  return data.data;
}

export async function createEvent(payload: NewEvent): Promise<void> {
  await apiClient.post("/evenements", payload);
}

export async function updateEvent(id: number, payload: Record<string, unknown>): Promise<void> {
  await apiClient.put(`/evenements/${id}`, payload);
}

// L'API ne filtre pas encore par événement : le tri est fait ici.
export async function getEventDashboard(id: string): Promise<EventDashboardData> {
  // En premier : une réponse 403 ou 404 évite tous les autres appels.
  const { data } = await apiClient.get<{ data: Evenement }>(`/evenements/${encodeURIComponent(id)}`);
  const event = data.data;
  const mine = <T extends { evenement_id: number }>(items: T[]) => items.filter((i) => i.evenement_id === event.id);

  const [events, organisations, guests, invitations, tickets, orders, assignments, scans] = await Promise.all([
    fetchAll<Evenement>("/evenements"),
    fetchAll<Organisation>("/organisations"),
    fetchAll<EventDashboardData["guests"][number] & { evenement_id: number }>("/invites"),
    fetchAll<EventDashboardData["invitations"][number] & { evenement_id: number }>("/invitations"),
    fetchAll<EventDashboardData["tickets"][number] & { invitation?: { evenement_id: number } }>("/billets"),
    fetchAll<{ evenement_id: number; statut: string; quota_invitations: number }>("/commandes"),
    fetchAll<{ evenement_id: number; statut: string }>("/affectations-agents"),
    fetchAll<EventDashboardData["scans"][number] & { evenement_id: number }>("/journaux-scans"),
  ]);

  return {
    event,
    events,
    organisations,
    guests: mine(guests),
    invitations: mine(invitations),
    tickets: tickets.filter((ticket) => ticket.invitation?.evenement_id === event.id),
    orderedQuota: mine(orders)
      .filter((order) => !order.statut.startsWith("ANNUL"))
      .reduce((sum, order) => sum + order.quota_invitations, 0),
    activeAgents: mine(assignments).filter((a) => a.statut === "ACTIF").length,
    scans: mine(scans),
  };
}
