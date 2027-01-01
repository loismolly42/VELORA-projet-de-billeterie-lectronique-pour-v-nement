import { notFound } from "next/navigation";
import { AdminNotificationsScreen } from "@/features/notifications/admin/notifications-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminNotificationsPage({ params }: PageProps<"/[lang]/admin/notifications">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return <AdminNotificationsScreen lang={lang} />;
}
