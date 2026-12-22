import type { NextRequest } from "next/server";

// Protection CSRF des requêtes qui modifient des données : le cookie de session
// est en SameSite=Lax, et on exige en plus que l'en-tête Origin (s'il est
// présent) désigne bien notre propre site.
export function isSameOrigin(request: NextRequest): boolean {
    const origin = request.headers.get("origin");
    if (!origin) return true;

    const host =
        request.headers.get("x-forwarded-host") ?? request.headers.get("host");

    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}
