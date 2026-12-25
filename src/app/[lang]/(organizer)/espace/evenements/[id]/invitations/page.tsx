import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InvitationsScreen } from "@/features/guest-management/components/invitations-screen";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

type Props = PageProps<"/[lang]/espace/evenements/[id]/invitations">;

export default function InvitationsPage({ params }: Props) {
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
    <InvitationsScreen
      key={id}
      id={id}
      lang={lang}
      t={getDictionary(lang).organizer}
      userName={user ? [user.prenom, user.nom].filter(Boolean).join(" ") : ""}
    />
  );
}
