import { fetchAll } from "@/features/event-management/api";
import type { Evenement, Guest, Scan, Ticket } from "@/features/event-management/types";
import { apiClient } from "@/lib/api/client";

// L'API limite d'elle-même ces listes aux événements auxquels l'agent est affecté.
export type Mission = { events: Evenement[]; tickets: Ticket[]; guests: Guest[]; scans: Scan[] };

export async function getMission(): Promise<Mission> {
  const [events, tickets, guests, scans] = await Promise.all([
    fetchAll<Evenement>("/evenements"),
    fetchAll<Ticket>("/billets"),
    fetchAll<Guest>("/invites"),
    fetchAll<Scan>("/journaux-scans"),
  ]);
  return { events, tickets, guests, scans };
}

export type ScanResponse = { resultat: string; date_heure_scan: string; billet: Ticket };

export async function scanTicket(ticketId: number): Promise<ScanResponse> {
  const appareil = navigator.userAgent.slice(0, 255);
  const { data } = await apiClient.post<ScanResponse>(`/billets/${ticketId}/scan`, { appareil });
  return data;
}
