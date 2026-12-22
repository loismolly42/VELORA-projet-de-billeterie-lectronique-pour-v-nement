import { apiClient } from "@/lib/api/client";
import type { LoginPayload, User } from "./types";

export async function login(payload: LoginPayload): Promise<{ user: User }> {
    const { data } = await apiClient.post<{ user: User }>("/auth/login", payload);
    return data;
}

export async function logout(): Promise<void> {
    await apiClient.post("/auth/logout");
}
