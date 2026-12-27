import Image from "next/image";
import { TicketQr } from "@/features/ticketing/components/ticket-qr";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatWhen } from "../../data";
import type { InvitationData } from "../../types";

export const CLASSIC_IMAGES: Record<string, string> = {
  imperial: "/images/landing/mariage.jpg",
  nocturne: "/images/landing/anniversaire.jpg",
  lounge: "/images/landing/soiree-privee.jpg",
};

/** Le billet violet historique de VELORA. */
export function ClassicCard({ data, lang, theme, code }: { data: InvitationData; lang: Locale; theme: string; code?: string | null }) {
  const s = getDictionary(lang).organizer.screens.tickets;
  const when = formatWhen(data, lang);
  return (
    <div className="flex w-full max-w-sm flex-col gap-gutter-md rounded-lg border-4 border-outline-dark bg-very-dark-purple p-gutter-md text-pure-white shadow-2xl">
      <div className="relative h-44 overflow-hidden rounded-md border border-outline-dark">
        <Image src={CLASSIC_IMAGES[theme] ?? CLASSIC_IMAGES.imperial} alt="" fill sizes="384px" className="object-cover" />
      </div>
      <div className="flex flex-col gap-gutter-xs px-2 text-center break-words">
        <span className="font-label text-label-sm text-lavender">{s.ticketFor.replace("{n}", String(data.places))}</span>
        <p className="font-display text-headline-md">{data.titre}</p>
        {data.celebres && <p className="font-title text-title-md">{data.celebres}</p>}
        {data.message && <p className="font-body text-body-sm text-lavender">{data.message}</p>}
        <div className="flex flex-col pt-2 font-label text-label-sm">
          <span>{data.dateAffichee || `${when.date} • ${when.time}`}</span>
          <span className="text-lavender">{data.lieu}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-gutter-md rounded-md border border-outline-dark bg-surface-card-dark p-gutter-md">
        <div className="flex min-w-0 flex-col gap-1">
          {data.invite && (
            <>
              <span className="font-label text-label-sm text-lavender">{s.guest}</span>
              <span className="font-title text-title-md break-words">{data.invite}</span>
            </>
          )}
          <span className="font-mono text-mono-sm text-lavender">{code === null ? "VLR-XXXXXXXX" : (code ?? data.reference)}</span>
        </div>
        <TicketQr content={data.code} label="QR code" className="h-24 w-24" />
      </div>
    </div>
  );
}
