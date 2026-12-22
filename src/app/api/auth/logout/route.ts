import { NextResponse, type NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/api/origin";
import { laravelRequest } from "@/lib/api/server";
import { clearSessionToken, getSessionToken } from "@/lib/auth/session";

// POST /api/auth/logout → révoque le jeton côté Laravel puis supprime le cookie.
export async function POST(request: NextRequest) {
    if (!isSameOrigin(request)) {
        return NextResponse.json({ message: "Origine non autorisée." }, { status: 403 });
    }

    const token = await getSessionToken();
    if (token) {
        await laravelRequest("/logout", { method: "POST", token }).catch(() => null);
    }
    await clearSessionToken();
    return new NextResponse(null, { status: 204 });
}
