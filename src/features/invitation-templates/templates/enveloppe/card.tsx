"use client";

import { Calendar, Clock, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { TicketQr } from "@/features/ticketing/components/ticket-qr";
import type { Locale } from "@/i18n/config";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { formatWhen } from "../../data";
import type { InvitationData } from "../../types";
import "./enveloppe.css";

/** La carte dépliée : réutilisée par la page invité et par l'aperçu de l'organisateur. */
export function EnvelopeCard({ data, lang, onEnlarge, children }: { data: InvitationData; lang: Locale; onEnlarge?: () => void; children?: ReactNode }) {
  const t = templateTexts(lang).guest;
  const when = formatWhen(data, lang);
  const kind = t.kind[data.eventType as keyof typeof t.kind] ?? t.kind.OTHER;
  const message = data.message || (data.eventType === "MARIAGE" && data.celebres ? t.message.MARIAGE : t.message.OTHER);

  return (
    <article className="ve-card">
      {["tl", "tr", "bl", "br"].map((corner) => (
        <svg key={corner} className={`ve-corner ve-${corner}`} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M2 38C2 18 18 2 38 2" />
          <ellipse cx="11" cy="17" rx="3" ry="7" transform="rotate(38 11 17)" />
        </svg>
      ))}
      <div className="ve-ornament" aria-hidden="true"><span /><i /><span /></div>
      <p className="ve-eyebrow">{kind}</p>
      <h1 className="ve-title">{data.celebres || data.titre}</h1>
      <p className="ve-message">{message}</p>

      <dl className="ve-facts">
        {([[Calendar, t.date, when.date], [Clock, t.time, when.time], [MapPin, t.venue, data.lieu]] as const).map(([Icon, label, value]) => (
          <div key={label}>
            <Icon size={16} aria-hidden="true" />
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="ve-holder">
        <div className="ve-holder-text">
          {data.invite && (
            <>
              <span className="ve-eyebrow">{t.personal}</span>
              <span className="ve-name">{data.invite}</span>
            </>
          )}
          {data.places > 1 && <span className="ve-small">{t.places.replace("{n}", String(data.places))}</span>}
          <span className="ve-ref">{t.reference} {data.reference}</span>
          {onEnlarge && <button type="button" onClick={onEnlarge} className="ve-link">{t.enlarge}</button>}
        </div>
        <div className="ve-qr"><TicketQr content={data.code} label={t.qr} className="h-24 w-24" /></div>
      </div>
      {children}
    </article>
  );
}
