import { fetchAll } from "@/features/event-management/api";
import type { Order, Organisation } from "@/features/event-management/types";
import { apiClient } from "@/lib/api/client";

// Comptes de la plateforme. Les invités ne sont pas des comptes : ils n'apparaissent pas ici.

export type Role = { id: number; nom: string; code: string };
export type Account = {
  id: number;
  nom: string;
  prenom: string | null;
  email: string;
  telephone: string | null;
  statut: string;
  roles?: Role[];
  created_at: string;
};
type Owned = Organisation & { utilisateur_responsable_id: number };
type Created = { id: number; nom: string; organisation_id: number; created_at: string };
type Audit = { id: number; user_id: number | null; description: string | null; created_at: string };

export async function loadUsers() {
  const [users, roles, organisations, events, orders, audit] = await Promise.all([
    fetchAll<Account>("/users"),
    fetchAll<Role>("/roles"),
    fetchAll<Owned>("/organisations"),
    fetchAll<Created>("/evenements"),
    fetchAll<Order & { utilisateur_id: number }>("/commandes"),
    fetchAll<Audit>("/historique-actions").catch(() => []),
  ]);
  return { users, roles, organisations, events, orders, audit };
}

export type UsersData = Awaited<ReturnType<typeof loadUsers>>;

export const fullName = (user: Pick<Account, "nom" | "prenom">) => [user.prenom, user.nom].filter(Boolean).join(" ");
export const hasRole = (user: Account, code: string) => Boolean(user.roles?.some((role) => role.code === code));

export type UserInput = {
  nom: string;
  prenom: string | null;
  email: string;
  telephone: string | null;
  password?: string;
  password_confirmation?: string;
  role_ids: number[];
  statut?: string;
};

export const createUser = (input: UserInput) => apiClient.post("/users", input);
export const updateUser = (id: number, input: Partial<UserInput>) => apiClient.put(`/users/${id}`, input);

export type Entry = { at: Date; userId: number; kind: "account" | "organisation" | "event" | "order" | "audit"; label: string };

/** Il n'existe pas de journal des comptes : l'activité est déduite des données enregistrées. */
export function activity({ users, organisations, events, orders, audit }: UsersData): Entry[] {
  const owners = new Map(organisations.map((o) => [o.id, o.utilisateur_responsable_id]));
  const entries: Entry[] = users.map((u) => ({ at: new Date(u.created_at), userId: u.id, kind: "account", label: "" }));
  for (const o of organisations as (Owned & { created_at?: string })[]) {
    if (o.created_at) entries.push({ at: new Date(o.created_at), userId: o.utilisateur_responsable_id, kind: "organisation", label: o.nom });
  }
  for (const e of events) {
    const owner = owners.get(e.organisation_id);
    if (owner) entries.push({ at: new Date(e.created_at), userId: owner, kind: "event", label: e.nom });
  }
  for (const o of orders) entries.push({ at: new Date(o.date_commande), userId: o.utilisateur_id, kind: "order", label: o.pack?.nom ?? o.reference });
  for (const a of audit) if (a.user_id) entries.push({ at: new Date(a.created_at), userId: a.user_id, kind: "audit", label: a.description ?? "" });
  return entries.sort((a, b) => b.at.getTime() - a.at.getTime());
}

/** Fichier CSV lisible par Excel en français (UTF-8 avec BOM, séparateur « ; »). */
export function toCsv(rows: string[][]): string {
  const cell = (value: string) => {
    // Un texte saisi par un utilisateur ne doit pas être exécuté comme formule.
    const formula = /^[=@\t\r]/.test(value) || (/^[+-]/.test(value) && !/^[+-][\d\s().-]*$/.test(value));
    return `"${(formula ? `'${value}` : value).replace(/"/g, '""')}"`;
  };
  return `\uFEFF${rows.map((row) => row.map(cell).join(";")).join("\r\n")}`;
}
