import { notFound } from "next/navigation";
import { InvitationsOverview } from "@/features/invitation-management/admin/overview-screen";
import { hasLocale } from "@/i18n/config";

export default async function AdminInvitationsPage({ params }: PageProps<"/[lang]/admin/invitations">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return <InvitationsOverview lang={lang} />;
}
