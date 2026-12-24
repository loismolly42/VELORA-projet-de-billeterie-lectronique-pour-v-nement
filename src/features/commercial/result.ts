import type { AccessRequestResult } from "./types";

// Résultat de l'envoi, conservé dans l'onglet (sessionStorage) le temps d'afficher
// la page de confirmation. Rien n'est gardé après la fermeture de l'onglet.

const RESULT_KEY = "velora_access_request_result";

export function storeResult(result: AccessRequestResult): void {
    try {
        window.sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
    } catch {
        // la page de confirmation affichera ses valeurs par défaut
    }
}

export function readResultRaw(): string | null {
    try {
        return window.sessionStorage.getItem(RESULT_KEY);
    } catch {
        return null;
    }
}

export function parseResult(raw: string | null): AccessRequestResult | null {
    try {
        return raw ? (JSON.parse(raw) as AccessRequestResult) : null;
    } catch {
        return null;
    }
}
