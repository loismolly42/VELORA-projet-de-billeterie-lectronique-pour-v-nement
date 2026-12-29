import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { AdminShell } from "./admin-shell";

// Prépare l'utilisateur connecté (déjà lu par <RoleGuard>, donc sans appel supplémentaire)
// et enveloppe la page dans la coquille commune.
export async function AdminFrame({ lang, children }: { lang: Locale; children: ReactNode }) {
  const dict = getDictionary(lang);
  const user = await getCurrentUser();

  const fullName = [user?.prenom, user?.nom].filter(Boolean).join(" ").trim();
  const initials =
    [user?.prenom, user?.nom]
      .filter(Boolean)
      .map((part) => (part as string).trim().charAt(0).toUpperCase())
      .join("")
      .slice(0, 2) || "SA";

  return (
    <AdminShell
      lang={lang}
      t={dict.admin}
      language={dict.language}
      user={{ name: fullName || dict.admin.dashboard.defaultName, initials }}
    >
      {children}
    </AdminShell>
  );
}
