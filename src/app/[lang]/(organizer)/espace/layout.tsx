import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { hasLocale } from "@/i18n/config";
import { ROLES } from "@/lib/permissions";

export default async function OrganizerLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={null}>
      <RoleGuard role={ROLES.organizer} lang={lang}>
        {children}
      </RoleGuard>
    </Suspense>
  );
}
