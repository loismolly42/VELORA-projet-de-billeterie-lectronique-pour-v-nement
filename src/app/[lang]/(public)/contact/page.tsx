import { notFound } from "next/navigation";
import { ContactPageContent } from "@/features/settings/public/pages";
import { hasLocale } from "@/i18n/config";
import { publicInfoTexts } from "@/i18n/dictionaries/public-info";

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <ContactPageContent t={publicInfoTexts(lang)} />;
}
