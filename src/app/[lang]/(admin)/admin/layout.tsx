import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { AdminShell } from "@/components/layouts/admin/admin-shell";
import { hasLocale, type Locale } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ROLES } from "@/lib/permissions";

export default async function AdminLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={null}>
      <RoleGuard role={ROLES.admin} lang={lang}>
        <Frame lang={lang}>{children}</Frame>
      </RoleGuard>
    </Suspense>
  );
}

// Barre latérale et en-tête communs à tous les écrans administrateur.
async function Frame({ lang, children }: { lang: Locale; children: ReactNode }) {
  const user = await getCurrentUser();
  const userName = [user?.prenom, user?.nom].filter(Boolean).join(" ");
  return <AdminShell lang={lang} userName={userName}>{children}</AdminShell>;
}
