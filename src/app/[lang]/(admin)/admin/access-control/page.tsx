import { notFound } from "next/navigation";
import { ControlScreen } from "@/features/access-management/admin/control-screen";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function AdminAccessControlPage({ params }: PageProps<"/[lang]/admin/access-control">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dictionary = getDictionary(lang);

  return <ControlScreen lang={lang} scanner={dictionary.agent} types={dictionary.organizer.screens.common.types} />;
}
