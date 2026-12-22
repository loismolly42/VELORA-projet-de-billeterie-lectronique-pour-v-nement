import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@/features/identity/types";
import { isSameOrigin } from "@/lib/api/origin";
import { laravelRequest } from "@/lib/api/server";
import { setSessionToken } from "@/lib/auth/session";

// POST /api/auth/login → Laravel POST /login, puis stockage du jeton dans un
// cookie httpOnly. Le jeton n'est jamais renvoyé au navigateur.
export async function POST(request: NextRequest) {
    if (!isSameOrigin(request)) {
        return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
    }

    let payload: { identifiant?: unknown; password?: unknown };
    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ message: "Requête invalide." }, { status: 400 });
    }

    try {
        const upstream = await laravelRequest("/login", {
            method: "POST",
            body: JSON.stringify({
                identifiant: payload.identifiant,
                password: payload.password,
            }),
        });
        const data = await upstream.json().catch(() => null);

        if (!upstream.ok || typeof data?.token !== "string") {
            const headers: Record<string, string> = {};
            const retryAfter = upstream.headers.get("retry-after");
            if (retryAfter) headers["Retry-After"] = retryAfter;
            return NextResponse.json(
                data ?? { message: "Réponse inattendue du serveur." },
                { status: upstream.ok ? 502 : upstream.status, headers },
            );
        }

        // La réponse de /login ne contient pas les rôles : on les lit avec le nouveau jeton.
        const me = await laravelRequest("/user", { token: data.token });
        if (!me.ok) {
            await laravelRequest("/logout", { method: "POST", token: data.token }).catch(() => null);
            return NextResponse.json({ message: "Profil introuvable." }, { status: 502 });
        }
        const meJson = (await me.json()) as { data?: User } & Partial<User>;
        const user = (meJson.data ?? meJson) as User;

        await setSessionToken(data.token);
        return NextResponse.json({ user });
    } catch {
        return NextResponse.json(
            { message: "Service momentanément indisponible." },
            { status: 502 },
        );
    }
}
