import type { AccessRequestValues } from "./schemas";
import type { AccessRequestResult } from "./types";

// Brouillon du formulaire (sauvegarde automatique prévue par la maquette) et résultat
// de l'envoi. Les données restent sur l'appareil de l'utilisateur. Le consentement
// n'est jamais mémorisé : il doit être redonné à chaque envoi.

const DRAFT_KEY = "velora_access_request_draft";
const RESULT_KEY = "velora_access_request_result";

export function loadDraft(): Partial<AccessRequestValues> | null {
    try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        return raw ? (JSON.parse(raw) as Partial<AccessRequestValues>) : null;
    } catch {
        return null;
    }
}

export function saveDraft(values: AccessRequestValues): void {
    try {
        const { consent, ...rest } = values;
        void consent;
        window.localStorage.setItem(DRAFT_KEY, JSON.stringify(rest));
    } catch {
        // Stockage indisponible (navigation privée, quota) : on continue sans brouillon.
    }
}

export function clearDraft(): void {
    try {
        window.localStorage.removeItem(DRAFT_KEY);
    } catch {
        // rien à faire
    }
}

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
