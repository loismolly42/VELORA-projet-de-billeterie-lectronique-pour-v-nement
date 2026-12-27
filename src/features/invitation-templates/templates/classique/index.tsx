"use client";

import { useState } from "react";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { downloadCalendar, mapUrl } from "../../data";
import { QrZoom } from "../../qr-zoom";
import type { Rsvp, TemplateProps } from "../../types";
import { ClassicCard } from "./card";

const button = "inline-flex cursor-pointer items-center justify-center rounded-full border border-lavender/50 px-gutter-md py-2.5 font-label text-label-md disabled:opacity-60 aria-pressed:bg-primary-purple";

export default function Classic({ data, lang, settings, features, rsvp, onRespond }: TemplateProps) {
  const t = templateTexts(lang).guest;
  const [zoom, setZoom] = useState(false);
  const [preview, setPreview] = useState<Rsvp | null>(null);
  const [failed, setFailed] = useState(false);
  const answer = onRespond ? rsvp : preview;
  const closed = data.statutEvenement === "TERMINEE" || data.statutEvenement === "ANNULEE";

  async function respond(value: Rsvp) {
    if (!onRespond) return setPreview(value);
    setFailed(false);
    await onRespond(value).catch(() => setFailed(true));
  }

  return (
    <div className="flex min-h-svh flex-1 flex-col items-center justify-center gap-gutter-md bg-surface-dark p-gutter-md text-pure-white">
      {data.statutBillet !== "VALIDE" && <p role="status" className="font-body text-body-md text-lavender">{data.statutBillet === "UTILISE" ? t.used : t.invalid}</p>}
      <ClassicCard data={data} lang={lang} theme={settings.theme} />
      <div className="flex max-w-sm flex-wrap justify-center gap-gutter-sm">
        <button type="button" onClick={() => setZoom(true)} className={button}>{t.enlarge}</button>
        {features.includes("rsvp") && !closed && (
          <>
            <button type="button" aria-pressed={answer === "CONFIRME"} onClick={() => void respond("CONFIRME")} className={button}>{t.confirm}</button>
            <button type="button" aria-pressed={answer === "DECLINE"} onClick={() => void respond("DECLINE")} className={button}>{t.decline}</button>
          </>
        )}
        {features.includes("calendrier") && <button type="button" onClick={() => downloadCalendar(data)} className={button}>{t.calendar}</button>}
        {features.includes("lieu") && <a href={mapUrl(data)} target="_blank" rel="noopener noreferrer" className={button}>{t.map}</a>}
      </div>
      <p role="status" className="font-body text-body-sm text-lavender">
        {failed ? t.failed : answer === "CONFIRME" ? t.confirmed : answer === "DECLINE" ? t.declined : ""}
      </p>
      {zoom && <QrZoom code={data.code} reference={data.reference} label={t.qr} closeLabel={t.close} onClose={() => setZoom(false)} />}
    </div>
  );
}
