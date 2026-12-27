import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GuestInvitation, type PublicInvitation } from "@/features/invitation-templates/guest-invitation";
import { hasLocale, type Locale } from "@/i18n/config";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { laravelRequest } from "@/lib/api/server";

// Page privée d'un invité : ni indexée, ni transmise aux sites visités depuis elle.
export const metadata: Metadata = {
  title: "Invitation personnelle — VELORA",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type Props = PageProps<"/[lang]/invitation/[token]">;

export default function InvitationPage({ params }: Props) {
  return (
    <Suspense fallback={<main className="flex min-h-svh flex-1 bg-surface-dark" />}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<Props, "params">) {
  const { lang, token } = await params;
  if (!hasLocale(lang) || !/^[A-Za-z0-9]{20,64}$/.test(token)) notFound();

  const response = await laravelRequest(`/public/invitations/${token}`).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) return <Unavailable lang={lang} />;
  const { data } = (await response.json()) as { data: PublicInvitation };

  return <GuestInvitation token={token} lang={lang} invitation={data} />;
}

function Unavailable({ lang }: { lang: Locale }) {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center p-gutter-lg text-center">
      <p className="font-body text-body-md">{templateTexts(lang).guest.unavailable}</p>
    </main>
  );
}
