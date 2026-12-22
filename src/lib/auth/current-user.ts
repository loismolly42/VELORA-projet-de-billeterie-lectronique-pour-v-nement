import "server-only";
import { cache } from "react";
import type { User } from "@/features/identity/types";
import { laravelRequest } from "@/lib/api/server";
import { getSessionToken } from "./session";

// Utilisateur connecté (avec ses rôles), lu auprès de l'API. Renvoie null si
// la session est absente ou refusée par l'API. Toute autre erreur est remontée
// plutôt que de déconnecter silencieusement l'utilisateur.
export const getCurrentUser = cache(async (): Promise<User | null> => {
    const token = await getSessionToken();
    if (!token) return null;

    const response = await laravelRequest("/user", { token });
    if (response.status === 401) return null;
    if (!response.ok) {
        throw new Error(`Lecture de l'utilisateur impossible (HTTP ${response.status}).`);
    }

    const json = (await response.json()) as { data?: User } & Partial<User>;
    return (json.data ?? json) as User;
});
