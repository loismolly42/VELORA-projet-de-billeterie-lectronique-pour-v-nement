import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccessRequestFlow } from "@/features/commercial/components/access-request-flow";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/demande-acces">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).meta.accessRequestTitle };
}

export default async function AccessRequestPage({ params }: PageProps<"/[lang]/demande-acces">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return <AccessRequestFlow lang={lang} t={dict.accessRequest} language={dict.language} />;
}
