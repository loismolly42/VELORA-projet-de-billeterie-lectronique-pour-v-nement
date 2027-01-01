import "server-only";
import { connection } from "next/server";
import { laravelRequest } from "@/lib/api/server";
import type { PublicSettings } from "../types";

/** Lecture à chaque requête : une modification dans l'administration apparaît aussitôt. */
export async function getPublicSettings(): Promise<PublicSettings | null> {
  await connection();
  try {
    const response = await laravelRequest("/public/parametres");
    return response.ok ? ((await response.json()).data as PublicSettings) : null;
  } catch {
    return null;
  }
}
