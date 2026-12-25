import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccessScreen } from "@/features/access-management/components/access-screen";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

type Props = PageProps<"/[lang]/espace/evenements/[id]/acces">;

export default function AccessPage({ params }: Props) {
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
    <AccessScreen
      key={id}
      id={id}
      lang={lang}
      t={getDictionary(lang).organizer}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
