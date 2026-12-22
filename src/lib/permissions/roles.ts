// Rôles VELORA (codes définis par le backend, table `roles`) et espace d'accueil de chacun.

export const ROLES = {
    admin: "ADMIN",
    organizer: "ORGANISATEUR",
    agent: "AGENT",
} as const;

export type RoleCode = (typeof ROLES)[keyof typeof ROLES];

const HOME_PATHS: Record<RoleCode, string> = {
    ADMIN: "/admin/dashboard",
    ORGANISATEUR: "/espace/dashboard",
    AGENT: "/agent/dashboard",
};

// Un utilisateur peut cumuler plusieurs rôles : on retient le premier de cette liste.
const ROLE_PRIORITY: RoleCode[] = [ROLES.admin, ROLES.organizer, ROLES.agent];

const SPACE_ROLES: { prefix: string; role: RoleCode }[] = [
    { prefix: "/admin", role: ROLES.admin },
    { prefix: "/espace", role: ROLES.organizer },
    { prefix: "/agent", role: ROLES.agent },
];

export function getHomePath(roleCodes: string[]): string | null {
    const role = ROLE_PRIORITY.find((code) => roleCodes.includes(code));
    return role ? HOME_PATHS[role] : null;
}

function isSafeInternalPath(path: string): boolean {
    return (
        path.startsWith("/") &&
        !path.startsWith("//") &&
        !path.includes("\\") &&
        !path.includes("://")
    );
}

// Destination après connexion : la page demandée au départ si elle appartient
// à un espace autorisé pour cet utilisateur, sinon son espace d'accueil.
export function resolvePostLoginPath(
    roleCodes: string[],
    requestedPath?: string | null,
): string {
    const home = getHomePath(roleCodes) ?? "/";

    if (requestedPath && isSafeInternalPath(requestedPath)) {
        const space = SPACE_ROLES.find(
            ({ prefix }) =>
                requestedPath === prefix || requestedPath.startsWith(`${prefix}/`),
        );
        if (space && roleCodes.includes(space.role)) return requestedPath;
    }

    return home;
}
