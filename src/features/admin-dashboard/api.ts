import { apiClient } from "@/lib/api/client";
import type { ResolvedPeriod } from "./period";

// Données du Dashboard, lues dans les endpoints EXISTANTS du backend (aucune agrégation
// côté navigateur : on n'utilise que les totaux de pagination et les champs exposés).

type Paginated<T> = { data: T[]; meta?: { total?: number } };

async function total(path: string, params: Record<string, string | number> = {}): Promise<number> {
    const { data } = await apiClient.get<Paginated<unknown>>(path, { params: { ...params, per_page: 1 } });
    if (typeof data.meta?.total !== "number") throw new Error(`Total absent de ${path}`);
    return data.meta.total;
}

export const fetchTotalUsers = () => total("/users");
export const fetchTotalEvents = () => total("/evenements");
export const fetchTotalInvitations = () => total("/invitations");
export const fetchTotalTickets = () => total("/billets");

// Validations d'accès réussies (résultat ACCEPTE) sur la période et la période précédente.
export async function fetchAccessValidations(period: ResolvedPeriod): Promise<{ current: number; previous: number }> {
    const count = (from: string, to: string) =>
        total("/journaux-scans", { resultat: "ACCEPTE", date_debut: from, date_fin: to });
    const [current, previous] = await Promise.all([
        count(period.from, period.to),
        count(period.prevFrom, period.prevTo),
    ]);
    return { current, previous };
}

export type TemplateUsage = { id: number; name: string; usage: number; share: number; image: string | null };

// Modèles d'invitation les plus utilisés (invitations_count est calculé par le backend).
export async function fetchTopTemplates(limit = 3): Promise<TemplateUsage[]> {
    const { data } = await apiClient.get<
        Paginated<{ id: number; nom: string; fichier_fond: string | null; invitations_count?: number }>
    >("/modeles-invitations", { params: { per_page: 100 } });

    const rows = data.data.map((model) => ({
        id: model.id,
        name: model.nom,
        usage: model.invitations_count ?? 0,
        image: model.fichier_fond && /^https?:\/\//.test(model.fichier_fond) ? model.fichier_fond : null,
    }));
    const sum = rows.reduce((acc, row) => acc + row.usage, 0);

    return rows
        .sort((a, b) => b.usage - a.usage)
        .slice(0, limit)
        .map((row) => ({ ...row, share: sum > 0 ? row.usage / sum : 0 }));
}

export type ActivityEntry = {
    id: number;
    userName: string | null;
    userId: number | null;
    description: string;
    resource: string;
    module: string;
    date: string;
};

// Dernières entrées de l'historique d'actions. Les noms sont résolus via GET /users/{id}
// (au plus 6 appels distincts), car la ressource n'expose que user_id.
export async function fetchRecentActivity(limit = 6): Promise<ActivityEntry[]> {
    const { data } = await apiClient.get<
        Paginated<{
            id: number;
            user_id: number | null;
            action: string;
            module: string;
            entite_type: string | null;
            entite_id: number | null;
            description: string | null;
            created_at: string;
        }>
    >("/historique-actions", { params: { per_page: limit } });

    const ids = [...new Set(data.data.map((row) => row.user_id).filter((id): id is number => id !== null))];
    const names = new Map<number, string>();
    await Promise.allSettled(
        ids.map(async (id) => {
            const { data: user } = await apiClient.get<{ data?: { nom: string; prenom: string | null } }>(
                `/users/${id}`,
            );
            if (user.data) names.set(id, [user.data.prenom, user.data.nom].filter(Boolean).join(" "));
        }),
    );

    return data.data.map((row) => ({
        id: row.id,
        userId: row.user_id,
        userName: row.user_id !== null ? (names.get(row.user_id) ?? null) : null,
        description: row.description || row.action,
        resource: row.entite_type ? `${row.entite_type}${row.entite_id ? ` #${row.entite_id}` : ""}` : "—",
        module: row.module,
        date: row.created_at,
    }));
}

export type PackUsage = { id: number; name: string; orders: number; share: number };

// Packs les plus commandés. Le champ commandes_count existe dans PackResource mais n'est
// renseigné que si le service fait un withCount('commandes') : sinon on renvoie null
// (indicateur « non disponible ») au lieu d'afficher des zéros trompeurs.
export async function fetchPackUsage(limit = 4): Promise<PackUsage[] | null> {
    const { data } = await apiClient.get<Paginated<{ id: number; nom: string; commandes_count?: number }>>(
        "/packs",
        { params: { per_page: 100 } },
    );
    if (data.data.some((pack) => typeof pack.commandes_count !== "number")) return null;

    const sum = data.data.reduce((acc, pack) => acc + (pack.commandes_count ?? 0), 0);
    return data.data
        .map((pack) => ({ id: pack.id, name: pack.nom, orders: pack.commandes_count ?? 0 }))
        .sort((a, b) => b.orders - a.orders)
        .slice(0, limit)
        .map((pack) => ({ ...pack, share: sum > 0 ? pack.orders / sum : 0 }));
}
