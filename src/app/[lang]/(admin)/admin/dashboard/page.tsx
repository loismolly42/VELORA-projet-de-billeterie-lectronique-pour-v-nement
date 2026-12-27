import Link from "next/link";
import { notFound } from "next/navigation";
import { LogoutButton } from "@/features/identity/components/logout-button";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";

// Page provisoire : sera remplacée par la maquette Stitch de cet espace.
export default async function AdminDashboardPage({ params }: PageProps<"/[lang]/admin/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { spaces } = getDictionary(lang);

  return (
    <main className="flex flex-1 flex-col items-start gap-gutter-lg p-page-margin">
      <h1 className="font-display text-headline-lg text-pure-white">{spaces.admin}</h1>
      <Link href={`/${lang}/admin/modeles`} className="rounded-full bg-primary-purple px-gutter-lg py-3 font-label text-label-md text-pure-white">
        {templateTexts(lang).admin.manage}
      </Link>
      <LogoutButton lang={lang} label={spaces.logout} pendingLabel={spaces.loggingOut} />
    </main>
  );
}
