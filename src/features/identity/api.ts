import { apiClient } from "@/lib/api/client";
import type { LoginPayload, User } from "./types";

export async function login(payload: LoginPayload): Promise<{ user: User }> {
    const { data } = await apiClient.post<{ user: User }>("/auth/login", payload);
    return data;
}

export async function logout(): Promise<void> {
    await apiClient.post("/auth/logout");
}

// ⚠ Route absente du backend actuel : POST /api/v1/forgot-password (corps : { email }).
// À créer côté Laravel ; la réponse doit rester identique que le compte existe ou non.
export async function requestPasswordReset(email: string): Promise<void> {
    await apiClient.post("/forgot-password", { email });
}
