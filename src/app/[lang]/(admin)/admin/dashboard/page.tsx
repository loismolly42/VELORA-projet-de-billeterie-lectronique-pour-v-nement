import { notFound } from "next/navigation";
import { AdminDashboardScreen } from "@/features/admin-dashboard/dashboard-screen";
import { hasLocale } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function AdminDashboardPage({ params }: PageProps<"/[lang]/admin/dashboard">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const user = await getCurrentUser();

  return <AdminDashboardScreen lang={lang} name={user?.prenom || user?.nom || ""} />;
}
