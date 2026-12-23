import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrganizerOverview } from "@/features/event-management/components/organizer-overview";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function OrganizerDashboardPage({ params }: PageProps<"/[lang]/espace/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={null}>
      <Overview lang={lang} />
    </Suspense>
  );
}

// La lecture de l'utilisateur dépend du cookie : elle doit rester sous <Suspense>.
async function Overview({ lang }: { lang: Locale }) {
  const { spaces, organizer } = getDictionary(lang);
  const user = await getCurrentUser();

  return (
    <OrganizerOverview
      lang={lang}
      t={organizer}
      logout={{ label: spaces.logout, pending: spaces.loggingOut }}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
