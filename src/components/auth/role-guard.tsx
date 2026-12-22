import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getHomePath, type RoleCode } from "@/lib/permissions";

// Vérifie, côté serveur, que l'utilisateur connecté possède le rôle attendu pour
// cet espace. À placer dans un <Suspense> (lecture du cookie = donnée dynamique).
export async function RoleGuard({ role, children }: { role: RoleCode; children: ReactNode }) {
    const user = await getCurrentUser();
    if (!user) redirect("/connexion");

    const roleCodes = user.roles.map((r) => r.code);
    if (!roleCodes.includes(role)) redirect(getHomePath(roleCodes) ?? "/connexion");

    return <>{children}</>;
}
