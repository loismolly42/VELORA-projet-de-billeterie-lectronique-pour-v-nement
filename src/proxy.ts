import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";

// Protège les espaces connectés : sans cookie de session, retour à la connexion
// (en mémorisant la page demandée). Le rôle exact est vérifié ensuite par
// <RoleGuard> dans le layout de chaque espace, et surtout par les Policies Laravel.
export function proxy(request: NextRequest) {
    if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = "";
    url.searchParams.set("redirect", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
}

export const config = {
    matcher: ["/espace/:path*", "/agent/:path*", "/admin/:path*"],
};
