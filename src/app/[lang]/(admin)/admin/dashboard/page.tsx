import Link from "next/link";
import { notFound } from "next/navigation";
import { gradientButton } from "@/components/organizer/shell-frame";
import { hasLocale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { getDictionary } from "@/i18n/dictionaries";

// Page provisoire : sera remplacée par la maquette Stitch de cet écran.
export default async function AdminDashboardPage({ params }: PageProps<"/[lang]/admin/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = adminTexts(lang).shell;

  return (
    <div className="flex flex-col items-start gap-gutter-md">
      <h1 className="font-display text-headline-lg">{getDictionary(lang).spaces.admin}</h1>
      <p className="font-body text-body-md text-muted-light">{t.dashboardNote}</p>
      <Link href={`/${lang}/admin/modeles`} className={gradientButton}>{t.manage}</Link>
    </div>
  );
}
