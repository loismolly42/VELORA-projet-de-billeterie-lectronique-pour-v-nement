import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AgentSpace } from "@/features/access-management/agent/agent-space";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

type Props = PageProps<"/[lang]/agent/dashboard">;

export default function AgentDashboardPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const user = await getCurrentUser();
  const dictionary = getDictionary(lang);

  return (
    <AgentSpace
      lang={lang}
      t={dictionary.agent}
      types={dictionary.organizer.screens.common.types}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
