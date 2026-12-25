import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventSettings } from "@/features/event-management/components/event-settings";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

type Props = PageProps<"/[lang]/espace/evenements/[id]/parametres">;

export default function SettingsPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const user = await getCurrentUser();

  return (
    <EventSettings
      key={id}
      id={id}
      lang={lang}
      t={getDictionary(lang).organizer}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
