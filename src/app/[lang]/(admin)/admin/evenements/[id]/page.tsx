import { notFound } from "next/navigation";
import { EventSheetScreen } from "@/features/event-management/admin/sheet-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminEventSheetPage({ params }: PageProps<"/[lang]/admin/evenements/[id]">) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();

  return <EventSheetScreen lang={lang} id={id} />;
}
