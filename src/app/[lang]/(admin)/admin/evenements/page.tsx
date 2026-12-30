import { notFound } from "next/navigation";
import { AdminEventsScreen } from "@/features/event-management/admin/events-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminEventsPage({ params }: PageProps<"/[lang]/admin/evenements">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return <AdminEventsScreen lang={lang} />;
}
