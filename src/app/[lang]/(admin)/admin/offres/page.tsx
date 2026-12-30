import { notFound } from "next/navigation";
import { OffersScreen } from "@/features/commercial/admin/offers-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminOffersPage({ params }: PageProps<"/[lang]/admin/offres">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return <OffersScreen lang={lang} />;
}
