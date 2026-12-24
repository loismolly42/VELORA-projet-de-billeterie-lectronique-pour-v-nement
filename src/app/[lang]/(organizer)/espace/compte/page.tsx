import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccountSettings } from "@/features/identity/components/account-settings";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function AccountPage({ params }: PageProps<"/[lang]/espace/compte">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <Suspense fallback={null}>
      <Account lang={lang} />
    </Suspense>
  );
}

async function Account({ lang }: { lang: Locale }) {
  const user = await getCurrentUser();
  if (!user) return null; // <RoleGuard> redirige déjà vers la connexion.
  const { spaces, organizer } = getDictionary(lang);

  return <AccountSettings lang={lang} t={organizer} logout={{ label: spaces.logout, pending: spaces.loggingOut }} user={user} />;
}
