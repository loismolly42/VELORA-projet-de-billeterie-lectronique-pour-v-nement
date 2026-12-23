import { apiClient } from "@/lib/api/client";
import type { Evenement, EventWithGuests, NewEvent, Organisation } from "./types";

type Page<T> = { data: T[]; meta?: { last_page?: number } };

// L'API pagine toutes ses listes (100 éléments maximum par page) et n'offre pas
// encore de filtre ni de compteur : on parcourt donc toutes les pages.
async function fetchAll<T>(path: string): Promise<T[]> {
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
