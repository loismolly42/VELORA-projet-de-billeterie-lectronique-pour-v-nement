import type { ModelRecord } from "@/features/invitation-templates/types";
import { apiClient } from "@/lib/api/client";
import type {
  AgentRequest, Assignment, EventDashboardData, Evenement, EventWithGuests, Guest, Invitation,
  NewEvent, Order, Organisation, Personalisation, Scan, Ticket,
} from "./types";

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

  const [events, organisations, guests, invitations, live, orders, assignments, agentRequests, models] = await Promise.all([
    fetchAll<Evenement>("/evenements"),
    fetchAll<Organisation>("/organisations"),
    fetchAll<Guest>("/invites"),
    fetchAll<Invitation>("/invitations"),
    getEntries(event.id),
    fetchAll<Order>("/commandes"),
    fetchAll<Assignment>("/affectations-agents"),
    fetchAll<AgentRequest>("/demandes-agents"),
    fetchAll<ModelRecord>("/modeles-invitations").catch(() => []),
  ]);

  return {
    models,
    event,
    events,
    organisations,
    guests: mine(guests),
    invitations: mine(invitations),
    ...live,
    orders: mine(orders),
    orderedQuota: mine(orders)
      .filter((order) => !order.statut.startsWith("ANNUL"))
      .reduce((sum, order) => sum + order.quota_invitations, 0),
    assignments: mine(assignments),
    activeAgents: mine(assignments).filter((a) => a.statut === "ACTIF").length,
    agentRequests: mine(agentRequests),
  };
}

// Données qui changent pendant l'événement : rechargées seules pour le suivi en direct.
export async function getEntries(eventId: number): Promise<{ tickets: Ticket[]; scans: Scan[] }> {
  const [tickets, scans] = await Promise.all([
    fetchAll<Ticket>("/billets"),
    fetchAll<Scan>("/journaux-scans"),
  ]);
  return {
    tickets: tickets.filter((ticket) => ticket.invitation?.evenement_id === eventId),
    scans: scans.filter((scan) => scan.evenement_id === eventId),
  };
}

export type GuestInput = { nom: string; prenom?: string | null; telephone: string | null; email: string | null };

export async function createGuest(eventId: number, guest: GuestInput): Promise<Guest> {
  const { data } = await apiClient.post<{ data: Guest }>("/invites", { ...guest, evenement_id: eventId });
  return data.data;
}

export async function updateGuest(id: number, guest: Partial<GuestInput>): Promise<void> {
  await apiClient.put(`/invites/${id}`, guest);
}

export async function deleteGuest(id: number): Promise<void> {
  await apiClient.delete(`/invites/${id}`);
}

// Une invitation par invité : c'est elle qui porte le type, le suivi d'envoi et le design.
export async function issueTicket(
  eventId: number,
  guestId: number,
  type: string,
  personnalisation: Personalisation,
  modeleId?: number | null,
): Promise<void> {
  const { data } = await apiClient.post<{ data: { id: number } }>("/invitations", {
    evenement_id: eventId,
    type_invitation: type,
    personnalisation,
    ...(modeleId ? { modele_id: modeleId } : {}),
  });
  try {
    await apiClient.post("/billets", { invitation_id: data.data.id, invite_id: guestId, type_billet: type });
  } catch (error) {
    // Sans billet, l'invitation créée ne sert à rien.
    await apiClient.delete(`/invitations/${data.data.id}`).catch(() => undefined);
    throw error;
  }
}

export async function updateInvitation(
  id: number,
  payload: { date_envoi?: string; canal_envoi?: string; personnalisation?: Personalisation; modele_id?: number },
): Promise<void> {
  await apiClient.put(`/invitations/${id}`, payload);
}

export async function createAgentRequest(payload: {
  evenement_id: number;
  nombre_agents: number;
  date_debut: string;
  date_fin: string;
  lieu_mission: string;
  description_besoin?: string;
}): Promise<void> {
  await apiClient.post("/demandes-agents", payload);
}

export async function cancelAgentRequest(id: number): Promise<void> {
  await apiClient.delete(`/demandes-agents/${id}`);
}

// Le serveur fixe lui-même le prix et le quota à partir du pack choisi.
export async function createOrder(eventId: number, packId: number): Promise<void> {
  await apiClient.post("/commandes", { evenement_id: eventId, pack_id: packId });
}
