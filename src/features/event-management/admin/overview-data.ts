import type { Account } from "@/features/commercial/admin/data";
import { fetchAll } from "../api";
import { parseEventDate } from "../dates";
import type { Invitation, Order, Organisation, Ticket } from "../types";
import type { SheetEvent } from "./data";
import { adminPhase } from "./status";

type Owner = Organisation & { telephone?: string | null; utilisateur_responsable_id?: number };

export async function loadOverview() {
  const [events, organisations, invitations, tickets, orders, users] = await Promise.all([
    fetchAll<SheetEvent>("/evenements"),
    fetchAll<Owner>("/organisations"),
    fetchAll<Invitation & { statut?: string }>("/invitations"),
    fetchAll<Ticket>("/billets"),
    fetchAll<Order>("/commandes"),
    // Sert seulement à afficher le téléphone du responsable.
    fetchAll<Account & { telephone: string | null }>("/users").catch(() => []),
  ]);
  const owners = new Map(organisations.map((o) => [o.id, o]));
  const phones = new Map(users.map((u) => [u.id, u.telephone]));
  const add = (map: Map<number, number>, key: number) => map.set(key, (map.get(key) ?? 0) + 1);
  const generated = new Map<number, number>();
  for (const i of invitations) if (i.statut !== "ANNULEE") add(generated, i.evenement_id);
  const total = new Map<number, number>();
  const used = new Map<number, number>();
  for (const t of tickets) {
    if (!t.invitation || t.statut === "ANNULE") continue;
    add(total, t.invitation.evenement_id);
    if (t.statut === "UTILISE") add(used, t.invitation.evenement_id);
  }

  return events.map((event) => {
    const owner = owners.get(event.organisation_id);
    const paid = orders.filter((o) => o.evenement_id === event.id && o.statut === "PAYEE");
    return {
      id: event.id,
      event,
      organiser: owner?.nom ?? "—",
      phone: owner?.telephone || (owner?.utilisateur_responsable_id ? phones.get(owner.utilisateur_responsable_id) : null) || "",
      start: parseEventDate(event.date_debut),
      created: new Date(event.created_at),
      phase: adminPhase(event, paid.length > 0),
      invitations: generated.get(event.id) ?? 0,
      tickets: total.get(event.id) ?? 0,
      used: used.get(event.id) ?? 0,
      packs: [...new Set(paid.flatMap((o) => (o.pack ? [o.pack.nom] : [])))].join(", "),
      amount: paid.reduce((sum, o) => sum + Number(o.montant), 0),
      paid: paid.length > 0,
    };
  });
}

export type EventRow = Awaited<ReturnType<typeof loadOverview>>[number];
export type Period = "all" | "week" | "month" | `${number}`;

export function inPeriod(row: EventRow, period: Period, now = new Date()) {
  if (period === "all") return true;
  if (period === "month") return row.start.getMonth() === now.getMonth() && row.start.getFullYear() === now.getFullYear();
  if (period === "week") {
    // Semaine du lundi au dimanche.
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const next = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
    return row.start >= monday && row.start < next;
  }
  return row.start.getFullYear() === Number(period);
}

export function creationsByMonth(rows: EventRow[], locale: string, now = new Date()) {
  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return {
      key: month.getTime(),
      label: month.toLocaleDateString(locale, { month: "short" }),
      value: rows.filter((r) => r.created.getFullYear() === month.getFullYear() && r.created.getMonth() === month.getMonth()).length,
    };
  });
}
