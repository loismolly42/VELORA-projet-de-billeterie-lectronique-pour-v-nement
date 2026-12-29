import {
    Banknote,
    Bell,
    FileText,
    Layers,
    LayoutDashboard,
    Mail,
    Package,
    PartyPopper,
    ScanQrCode,
    Settings,
    Users,
    type LucideIcon,
} from "lucide-react";

// Architecture de la sidebar de l'administration : exactement celle de la maquette
// Stitch validée. Aucun sous-menu ne doit être ajouté sans accord.
// Chemins sans préfixe de langue ; les libellés sont dans le dictionnaire (admin.sidebar).

export type AdminNavItem = { id: string; href: string; icon: LucideIcon };

export type AdminNavGroupId = "users" | "events" | "commercial" | "invitations";

export type AdminNavGroup = {
    id: AdminNavGroupId;
    items: AdminNavItem[];
};

export const adminDashboard: AdminNavItem = {
    id: "dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
};

export const adminGroups: AdminNavGroup[] = [
    {
        id: "users",
        items: [{ id: "overview", href: "/admin/utilisateurs", icon: Users }],
    },
    {
        id: "events",
        items: [
            { id: "overview", href: "/admin/evenements", icon: PartyPopper },
            // TODO : la maquette place « Fiche événement » dans la sidebar ; la route
            // définitive (avec identifiant d'événement) sera fixée à l'étape correspondante.
            { id: "eventSheet", href: "/admin/evenements/fiche", icon: FileText },
        ],
    },
    {
        id: "commercial",
        items: [
            { id: "overview", href: "/admin/commercial", icon: Banknote },
            { id: "offersPacks", href: "/admin/commercial/offres-packs", icon: Package },
        ],
    },
    {
        id: "invitations",
        items: [
            { id: "overview", href: "/admin/invitations", icon: Mail },
            { id: "templates", href: "/admin/invitations/modeles", icon: Layers },
            { id: "accessControl", href: "/admin/invitations/access-control", icon: ScanQrCode },
        ],
    },
];

export const adminBottomItems: AdminNavItem[] = [
    { id: "notifications", href: "/admin/notifications", icon: Bell },
    { id: "settings", href: "/admin/parametres", icon: Settings },
];

// Entrée de navigation active pour un chemin (sans langue) : la correspondance la plus précise l'emporte.
export function findActiveNav(
    path: string,
): { group: AdminNavGroupId | null; item: AdminNavItem } | null {
    const candidates: { group: AdminNavGroupId | null; item: AdminNavItem }[] = [
        { group: null, item: adminDashboard },
        ...adminGroups.flatMap((group) => group.items.map((item) => ({ group: group.id, item }))),
        ...adminBottomItems.map((item) => ({ group: null, item })),
    ];
    const matches = candidates.filter(
        ({ item }) => path === item.href || path.startsWith(`${item.href}/`),
    );
    return matches.sort((a, b) => b.item.href.length - a.item.href.length)[0] ?? null;
}
