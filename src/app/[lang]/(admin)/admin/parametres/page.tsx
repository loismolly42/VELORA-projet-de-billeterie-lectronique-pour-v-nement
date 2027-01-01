import { notFound } from "next/navigation";
import { AdminSettingsScreen } from "@/features/settings/admin/settings-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminSettingsPage({ params }: PageProps<"/[lang]/admin/parametres">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <AdminSettingsScreen lang={lang} />;
}
