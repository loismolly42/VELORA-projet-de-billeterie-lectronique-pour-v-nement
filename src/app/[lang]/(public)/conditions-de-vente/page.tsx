import { notFound } from "next/navigation";
import { SalesTermsPageContent } from "@/features/settings/public/pages";
import { hasLocale } from "@/i18n/config";
import { publicInfoTexts } from "@/i18n/dictionaries/public-info";

export default async function SalesTermsPage({ params }: PageProps<"/[lang]/conditions-de-vente">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <SalesTermsPageContent t={publicInfoTexts(lang)} lang={lang} />;
}
