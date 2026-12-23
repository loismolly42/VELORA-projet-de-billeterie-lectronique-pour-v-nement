import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { LOCALE_COOKIE, negotiateLocale, stripLocale, withLocale } from "@/i18n/config";

// 1. Langue : toute URL doit commencer par /fr ou /en. Sinon, redirection vers
//    la langue du visiteur (cookie, puis navigateur, puis français).
// 2. Espaces connectés : sans cookie de session, retour à la connexion en
//    mémorisant la page demandée. Le rôle exact est vérifié ensuite par
//    <RoleGuard> dans chaque espace, et surtout par les Policies Laravel.

const PROTECTED_PREFIXES = ["/espace", "/agent", "/admin"];

function isProtected(path: string): boolean {
    return PROTECTED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;
    const { locale, path } = stripLocale(pathname);

    if (!locale) {
        const preferred = negotiateLocale(
            request.cookies.get(LOCALE_COOKIE)?.value,
            request.headers.get("accept-language"),
        );
        const url = request.nextUrl.clone();
        url.pathname = withLocale(preferred, pathname);
        return NextResponse.redirect(url);
    }

    if (isProtected(path) && !request.cookies.has(SESSION_COOKIE)) {
        const url = request.nextUrl.clone();
        url.pathname = withLocale(locale, "/connexion");
        url.search = "";
        url.searchParams.set("redirect", pathname + search);
        return NextResponse.redirect(url);
    }

    return NextResponse.next();
}

export const config = {
    // Pages uniquement : on exclut l'API, les fichiers internes et tout fichier avec extension.
    matcher: ["/((?!api|_next|.*\\..*).*)"],
};
