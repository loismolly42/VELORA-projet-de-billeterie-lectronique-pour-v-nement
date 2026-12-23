import { notFound } from "next/navigation";
import { LogoutButton } from "@/features/identity/components/logout-button";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Page provisoire : sera remplacée par la maquette Stitch de cet espace.
export default async function AgentDashboardPage({ params }: PageProps<"/[lang]/agent/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { spaces } = getDictionary(lang);

  return (
    <main className="flex flex-1 flex-col items-start gap-gutter-lg p-page-margin">
      <h1 className="font-display text-headline-lg text-pure-white">{spaces.agent}</h1>
      <LogoutButton lang={lang} label={spaces.logout} pendingLabel={spaces.loggingOut} />
    </main>
  );
}
