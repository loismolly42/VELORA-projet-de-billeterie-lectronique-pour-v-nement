import { notFound } from "next/navigation";
import { ModelsScreen } from "@/features/invitation-templates/admin/models-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminModelsPage({ params }: PageProps<"/[lang]/admin/modeles">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return <ModelsScreen lang={lang} />;
}
