import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventDashboard } from "@/features/event-management/components/event-dashboard";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

type Props = PageProps<"/[lang]/espace/evenements/[id]">;

export default function EventDashboardPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Dashboard params={params} />
    </Suspense>
  );
}

async function Dashboard({ params }: Pick<Props, "params">) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const user = await getCurrentUser();

  return (
    <EventDashboard
      key={id}
      id={id}
      lang={lang}
      t={getDictionary(lang).organizer}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
