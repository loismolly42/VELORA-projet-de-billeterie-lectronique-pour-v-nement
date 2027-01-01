import { fetchPayments, type Payment } from "@/features/commercial/admin/data";
import { fetchAll } from "@/features/event-management/api";
import type { SheetEvent } from "@/features/event-management/admin/data";
import { adminPhase } from "@/features/event-management/admin/status";
import type { Invitation, Order, Organisation, Scan, Ticket } from "@/features/event-management/types";
import { fullName, hasRole, type Account } from "@/features/identity/admin/data";
import type { ModelRecord } from "@/features/invitation-templates/types";

// Tableau de bord : chiffres calculés à partir des listes déjà exposées par l'API.

type Dated = { created_at: string };
export type Model = ModelRecord & Dated;
type AgentRequest = Dated & { id: number; utilisateur_id: number; nombre_agents: number; statut: string; evenement?: { nom: string } };

export async function loadDashboard() {
  const [users, organisations, events, invitations, tickets, orders, payments, scans, models, requests] = await Promise.all([
    fetchAll<Account>("/users"),
    fetchAll<Organisation & Dated & { utilisateur_responsable_id: number }>("/organisations"),
    fetchAll<SheetEvent>("/evenements"),
    fetchAll<Invitation & Dated & { statut?: string; date_creation: string | null }>("/invitations"),
    fetchAll<Ticket & Dated & { date_generation: string | null }>("/billets"),
    fetchAll<Order & { utilisateur_id: number }>("/commandes"),
    fetchPayments() as Promise<(Payment & Dated & { date_paiement: string | null; devise: string; utilisateur_id: number })[]>,
    fetchAll<Scan>("/journaux-scans"),
    fetchAll<Model>("/modeles-invitations"),
    fetchAll<AgentRequest>("/demandes-agents"),
  ]);
  return { users, organisations, events, invitations, tickets, orders, payments, scans, models, requests, loadedAt: new Date() };
}

export type Dashboard = Awaited<ReturnType<typeof loadDashboard>>;

/* ---------- Périodes ---------- */

export type PeriodKey = "today" | "7" | "30" | "365" | "custom";
export type Range = { from: Date; to: Date };

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const nextDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

/** Intervalle [from, to[ de la période choisie ; null tant que les dates personnalisées sont incomplètes. */
export function rangeOf(period: PeriodKey, custom: { from: string; to: string }, now = new Date()): Range | null {
  if (period === "custom") {
    if (!custom.from || !custom.to || custom.from > custom.to) return null;
    return { from: startOfDay(new Date(`${custom.from}T00:00`)), to: nextDay(new Date(`${custom.to}T00:00`)) };
  }
  const to = nextDay(now);
  // « 12 mois » : douze mois calendaires, mois en cours compris.
  if (period === "365") return { from: new Date(now.getFullYear(), now.getMonth() - 11, 1), to };
  const days = period === "today" ? 1 : Number(period);
  return { from: new Date(to.getFullYear(), to.getMonth(), to.getDate() - days), to };
}

/** Décalage vers la période précédente : un an pour douze mois, sinon la durée de la période. */
export function shifter({ from, to }: Range) {
  const span = to.getTime() - from.getTime();
  const days = span / 86_400_000;
  const yearly = from.getDate() === 1 && days > 330 && days <= 367;
  return (date: Date) => (yearly ? new Date(date.getFullYear() - 1, date.getMonth(), date.getDate()) : new Date(date.getTime() - span));
}

export const previous = (range: Range): Range => ({ from: shifter(range)(range.from), to: shifter(range)(range.to) });
export const inRange = (date: Date, { from, to }: Range) => date >= from && date < to;

/** Découpage d'une période pour les graphiques : heures, jours ou mois selon sa durée. */
export function buckets({ from, to }: Range): Range[] {
  const days = Math.round((to.getTime() - from.getTime()) / 86_400_000);
  const starts: Date[] = [];
  if (days <= 1) for (let h = 0; h < 24; h += 4) starts.push(new Date(from.getFullYear(), from.getMonth(), from.getDate(), h));
  else if (days <= 62) {
    const step = days <= 14 ? 1 : Math.ceil(days / 8);
    for (let d = 0; d < days; d += step) starts.push(new Date(from.getFullYear(), from.getMonth(), from.getDate() + d));
  } else {
    // Au plus douze tranches d'un nombre entier de mois.
    const step = Math.ceil(days / 30.5 / 12);
    for (let d = from; d < to; d = new Date(d.getFullYear(), d.getMonth() + step, 1)) starts.push(d);
  }
  return starts.map((start, i) => ({ from: start, to: starts[i + 1] ?? to }));
}

/* ---------- Indicateurs ---------- */

export type Figure = { total: number; added: number; before: number };
export type Amounts = Record<string, Figure>;

export const paymentDate = (p: Dashboard["payments"][number]) => new Date(p.date_paiement ?? p.created_at);
export const paidPayments = (data: Dashboard) => data.payments.filter((p) => p.statut === "PAYE");

function figure<T>(items: T[], date: (item: T) => Date, range: Range, weight: (item: T) => number = () => 1): Figure {
  const sum = (test: (at: Date) => boolean) => items.reduce((total, item) => (test(date(item)) ? total + weight(item) : total), 0);
  const before = previous(range);
  return { total: sum((at) => at < range.to), added: sum((at) => inRange(at, range)), before: sum((at) => inRange(at, before)) };
}

export function figures(data: Dashboard, range: Range) {
  const created = (item: Dated) => new Date(item.created_at);
  const paid = paidPayments(data);
  const currencies = [...new Set(paid.map((p) => p.devise || "XAF"))];
  return {
    users: figure(data.users, created, range),
    organisers: figure(data.users.filter((u) => u.statut === "ACTIF" && hasRole(u, "ORGANISATEUR")), created, range),
    events: figure(data.events, created, range),
    invitations: figure(data.invitations.filter((i) => i.statut !== "ANNULEE"), (i) => new Date(i.date_creation ?? i.created_at), range),
    tickets: figure(data.tickets.filter((t) => t.statut !== "ANNULE"), (t) => new Date(t.date_generation ?? t.created_at), range),
    payments: figure(paid, paymentDate, range),
    // Des devises différentes ne s'additionnent pas.
    revenue: Object.fromEntries((currencies.length ? currencies : ["XAF"]).map((currency) => [currency, figure(paid.filter((p) => (p.devise || "XAF") === currency), paymentDate, range, (p) => Number(p.montant))])) as Amounts,
    entries: figure(data.scans.filter((s) => s.resultat === "ACCEPTE"), (s) => new Date(s.date_heure_scan), range),
  };
}

/* ---------- Répartitions ---------- */

/** Décompte trié par fréquence décroissante. */
export function ranking<K>(keys: K[]): [K, number][] {
  const counts = new Map<K, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/* ---------- Activité et actions à traiter ---------- */

export type Entry = {
  at: Date;
  who: string;
  kind: "account" | "organisation" | "event" | "order" | "payment" | "model" | "request";
  resource: string;
  status: string;
};

export function activity(data: Dashboard): Entry[] {
  const users = new Map(data.users.map((u) => [u.id, fullName(u)]));
  const organisations = new Map(data.organisations.map((o) => [o.id, o]));
  const orders = new Map(data.orders.map((o) => [o.id, o]));
  const paid = new Set(data.orders.filter((o) => o.statut === "PAYEE").map((o) => o.evenement_id));
  const who = (id: number) => users.get(id) ?? "—";
  const entry = (at: string, rest: Omit<Entry, "at">): Entry => ({ at: new Date(at), ...rest });

  return [
    ...data.users.map((u) => entry(u.created_at, { who: fullName(u), kind: "account", resource: u.email, status: u.statut })),
    ...data.organisations.map((o) => entry(o.created_at, { who: who(o.utilisateur_responsable_id), kind: "organisation", resource: o.nom, status: "" })),
    ...data.events.map((e) => entry(e.created_at, { who: organisations.get(e.organisation_id)?.nom ?? "—", kind: "event", resource: e.nom, status: adminPhase(e, paid.has(e.id)) })),
    ...data.orders.map((o) => entry(o.date_commande, { who: who(o.utilisateur_id), kind: "order", resource: o.pack?.nom ?? o.reference, status: o.statut })),
    ...data.payments.map((p) => entry(p.date_paiement ?? p.created_at, { who: who(p.utilisateur_id), kind: "payment", resource: orders.get(p.commande_id ?? 0)?.pack?.nom ?? p.methode, status: p.statut })),
    ...data.models.map((m) => entry(m.created_at, { who: "VELORA", kind: "model", resource: m.nom, status: m.statut })),
    ...data.requests.map((r) => entry(r.created_at, { who: who(r.utilisateur_id), kind: "request", resource: r.evenement?.nom ?? "—", status: r.statut })),
  ].sort((a, b) => b.at.getTime() - a.at.getTime());
}

export type Todo = { key: "orders" | "requests" | "unpaid" | "models" | "suspended"; count: number; priority: "high" | "medium" | "normal"; path: string | null };

export function todos(data: Dashboard, now = new Date()): Todo[] {
  const paid = new Set(data.orders.filter((o) => o.statut === "PAYEE").map((o) => o.evenement_id));
  const soon = new Date(now.getTime() + 14 * 86_400_000);
  const list: Todo[] = [
    { key: "orders", count: data.orders.filter((o) => o.statut === "EN_ATTENTE").length, priority: "high", path: "/admin/commandes" },
    { key: "unpaid", count: data.events.filter((e) => adminPhase(e, paid.has(e.id)) === "draft" && new Date(e.date_debut) >= now && new Date(e.date_debut) <= soon).length, priority: "medium", path: "/admin/evenements" },
    { key: "requests", count: data.requests.filter((r) => r.statut === "EN_ATTENTE").length, priority: "medium", path: null },
    { key: "models", count: data.models.filter((m) => m.statut === "BROUILLON").length, priority: "normal", path: "/admin/modeles" },
    { key: "suspended", count: data.users.filter((u) => u.statut !== "ACTIF").length, priority: "normal", path: "/admin/utilisateurs" },
  ];
  return list.filter((todo) => todo.count > 0);
}
