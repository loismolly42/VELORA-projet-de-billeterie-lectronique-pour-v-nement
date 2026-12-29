import { laravelRequest } from "@/lib/api/server";

// Fichiers d'un modèle importé, chargés par le cadre isolé : /modeles/<clé>/<fichier>
// → Laravel /api/v1/public/modeles/<clé>/<fichier>. Sans jeton : la clé aléatoire
// de la version sert d'accès. Les en-têtes de sécurité de Laravel sont conservés.
const FORWARDED = [
  "content-type", "content-security-policy", "x-content-type-options",
  "referrer-policy", "access-control-allow-origin", "cache-control",
];

export async function GET(_request: Request, { params }: { params: Promise<{ cle: string; chemin: string[] }> }) {
  const { cle, chemin } = await params;
  const unsafe = !/^[A-Za-z0-9]{1,40}$/.test(cle) || chemin.some((part) => part === ".." || part === "." || part.includes("\\"));
  if (unsafe) return new Response(null, { status: 404 });

  const upstream = await laravelRequest(`/public/modeles/${cle}/${chemin.map(encodeURIComponent).join("/")}`).catch(() => null);
  if (!upstream) return new Response(null, { status: 502 });
  if (!upstream.ok) return new Response(null, { status: upstream.status });

  const headers = new Headers();
  for (const name of FORWARDED) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  // Sans politique d'isolement, le fichier n'est pas servi.
  if (!headers.get("content-security-policy")?.startsWith("sandbox")) return new Response(null, { status: 502 });

  return new Response(upstream.body, { headers });
}
