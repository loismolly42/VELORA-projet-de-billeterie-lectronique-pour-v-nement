import { NextResponse, type NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/api/origin";
import { laravelRequest, UPLOAD_TIMEOUT_MS } from "@/lib/api/server";
import { clearSessionToken, getSessionToken } from "@/lib/auth/session";

// Relais générique : /api/<chemin> → Laravel /api/v1/<chemin>, avec le jeton du
// cookie httpOnly en en-tête Authorization. Toutes les fonctionnalités futures
// (événements, invités, billets…) passent par ici ; Laravel reste seul juge
// des permissions (Policies).

type Context = { params: Promise<{ path: string[] }> };

async function forward(request: NextRequest, { params }: Context) {
    const { path } = await params;

    if (path.some((segment) => segment === ".." || segment === "." || segment.includes("\\"))) {
        return NextResponse.json({ message: "Chemin invalide." }, { status: 400 });
    }

    const method = request.method;
    const hasBody = method !== "GET" && method !== "HEAD";
    if (hasBody && !isSameOrigin(request)) {
        return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
    }

    const token = await getSessionToken();
    const target = `/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

    let upstream: Response;
    try {
        upstream = await laravelRequest(target, {
            method,
            token,
            body: hasBody ? await request.arrayBuffer() : undefined,
            contentType: request.headers.get("content-type"),
            timeoutMs: request.headers.get("content-type")?.startsWith("multipart/") ? UPLOAD_TIMEOUT_MS : undefined,
        });
    } catch {
        return NextResponse.json(
            { message: "Service momentanément indisponible." },
            { status: 502 },
        );
    }

    // Jeton refusé (révoqué, utilisateur désactivé…) : on supprime le cookie.
    if (upstream.status === 401 && token) await clearSessionToken();

    const headers = new Headers();
    for (const name of ["content-type", "content-disposition", "retry-after"]) {
        const value = upstream.headers.get(name);
        if (value) headers.set(name, value);
    }
    return new Response(upstream.status === 204 ? null : upstream.body, {
        status: upstream.status,
        headers,
    });
}

export {
    forward as GET,
    forward as POST,
    forward as PUT,
    forward as PATCH,
    forward as DELETE,
};
