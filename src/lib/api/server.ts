import "server-only";

// Appels serveur → API Laravel (/api/v1). À n'utiliser que côté serveur.

const REQUEST_TIMEOUT_MS = 15_000;
/** Envoi de fichiers (archive d'un modèle) : plus long qu'une requête ordinaire. */
export const UPLOAD_TIMEOUT_MS = 120_000;

function getApiUrl(): string {
    const url = process.env.API_URL;
    if (!url) {
        throw new Error(
            "La variable d'environnement API_URL est absente. Copiez .env.example vers .env.local.",
        );
    }
    return url.replace(/\/+$/, "");
}

type LaravelRequestOptions = {
    method?: string;
    body?: BodyInit | null;
    token?: string | null;
    contentType?: string | null;
    timeoutMs?: number;
};

export function laravelRequest(
    path: string,
    { method = "GET", body, token, contentType, timeoutMs = REQUEST_TIMEOUT_MS }: LaravelRequestOptions = {},
): Promise<Response> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body) headers["Content-Type"] = contentType ?? "application/json";

    return fetch(`${getApiUrl()}${path}`, {
        method,
        headers,
        body: body ?? undefined,
        cache: "no-store",
        signal: AbortSignal.timeout(timeoutMs),
    });
}
