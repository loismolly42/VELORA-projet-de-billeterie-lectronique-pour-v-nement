import { notFound } from "next/navigation";
import { AdminUsersScreen } from "@/features/identity/admin/users-screen";
import { hasLocale } from "@/i18n/config";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function AdminUsersPage({ params }: PageProps<"/[lang]/admin/utilisateurs">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const user = await getCurrentUser();

  return <AdminUsersScreen lang={lang} currentUserId={user?.id ?? 0} />;
}
