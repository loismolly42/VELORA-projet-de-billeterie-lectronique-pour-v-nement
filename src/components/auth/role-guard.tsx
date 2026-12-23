import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getHomePath, type RoleCode } from "@/lib/permissions";
import { withLocale, type Locale } from "@/i18n/config";

// Vérifie, côté serveur, que l'utilisateur connecté possède le rôle attendu pour
// cet espace. À placer dans un <Suspense> (lecture du cookie = donnée dynamique).
export async function RoleGuard({
  role,
  lang,
  children,
}: {
  role: RoleCode;
  lang: Locale;
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect(withLocale(lang, "/connexion"));

  const roleCodes = user.roles.map((r) => r.code);
  if (!roleCodes.includes(role)) {
    redirect(withLocale(lang, getHomePath(roleCodes) ?? "/connexion"));
  }

  return <>{children}</>;
}
