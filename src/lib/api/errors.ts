import axios from "axios";

export type ApiErrorInfo = {
    status: number | null;
    message: string | null;
    fieldErrors: Record<string, string[]>;
};

// Normalise une erreur Axios renvoyée par l'API (format Laravel :
// { message, errors: { champ: ["..."] } }).
export function parseApiError(error: unknown): ApiErrorInfo {
    if (!axios.isAxiosError(error)) {
        return { status: null, message: null, fieldErrors: {} };
    }

    const data = error.response?.data as
        | { message?: unknown; errors?: unknown }
        | undefined;

    const fieldErrors: Record<string, string[]> = {};
    if (data?.errors && typeof data.errors === "object") {
        for (const [field, messages] of Object.entries(data.errors)) {
            if (Array.isArray(messages)) {
                fieldErrors[field] = messages.filter(
                    (m): m is string => typeof m === "string",
                );
            }
        }
    }

    return {
        status: error.response?.status ?? null,
        message: typeof data?.message === "string" ? data.message : null,
        fieldErrors,
    };
}
