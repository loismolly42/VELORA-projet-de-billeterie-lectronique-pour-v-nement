// Configuration des langues de VELORA. Fichier sans dépendance serveur :
// utilisable aussi bien dans le proxy, les Server Components que les Client Components.

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fr";

// Cookie qui mémorise le dernier choix de langue de l'utilisateur.
export const LOCALE_COOKIE = "velora_locale";

export function hasLocale(value: string | null | undefined): value is Locale {
    return !!value && (locales as readonly string[]).includes(value);
}

// "/connexion" → "/fr/connexion" ; "/" → "/fr" ; "/#packs" → "/fr#packs"
export function withLocale(lang: Locale, path: string): string {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (normalized === "/") return `/${lang}`;
    if (normalized.startsWith("/#") || normalized.startsWith("/?")) {
        return `/${lang}${normalized.slice(1)}`;
    }
    return `/${lang}${normalized}`;
}

// "/fr/connexion" → { locale: "fr", path: "/connexion" }
export function stripLocale(pathname: string): { locale: Locale | null; path: string } {
    const [, first, ...rest] = pathname.split("/");
    if (hasLocale(first)) {
        return { locale: first, path: `/${rest.join("/")}` };
    }
    return { locale: null, path: pathname };
}

// Même page dans une autre langue : "/fr/connexion" → "/en/connexion".
export function switchLocalePath(pathname: string, target: Locale): string {
    return withLocale(target, stripLocale(pathname).path);
}

// Choix de la langue d'un nouveau visiteur : cookie, puis en-tête Accept-Language, puis français.
export function negotiateLocale(
    cookieValue: string | null | undefined,
    acceptLanguage: string | null | undefined,
): Locale {
    if (hasLocale(cookieValue)) return cookieValue;

    const requested = (acceptLanguage ?? "")
        .split(",")
        .map((part) => {
            const [tag, ...params] = part.trim().split(";");
            const q = params.find((p) => p.trim().startsWith("q="));
            return { tag: tag.toLowerCase().split("-")[0], q: q ? Number(q.trim().slice(2)) : 1 };
        })
        .filter((entry) => entry.tag && !Number.isNaN(entry.q))
        .sort((a, b) => b.q - a.q);

    return requested.find((entry) => hasLocale(entry.tag))?.tag as Locale | undefined ?? defaultLocale;
}

// Mémorise le choix de langue (à appeler depuis un gestionnaire d'événement côté navigateur).
export function persistLocale(lang: Locale): void {
    document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}
