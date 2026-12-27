import { notFound } from "next/navigation";
import { ModelsScreen } from "@/features/invitation-templates/admin/models-screen";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default async function AdminModelsPage({ params }: PageProps<"/[lang]/admin/modeles">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { spaces } = getDictionary(lang);

  return <ModelsScreen lang={lang} logout={spaces.logout} loggingOut={spaces.loggingOut} />;
}
