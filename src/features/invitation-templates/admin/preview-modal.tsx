"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { fill } from "@/features/event-management/components/ui";
import { sampleData } from "../data";
import { Experience } from "../experience";
import { ImportedExperience } from "../imported/imported-experience";
import type { ImportedVersion, TemplateConfig } from "../types";
import { AdminModal, ghostButton, primaryButton, small } from "./ui";

export function PreviewModal({ lang, name, config, imported, onClose }: {
  lang: Locale; name: string; config: TemplateConfig; imported?: ImportedVersion | null; onClose: () => void;
}) {
  const t = adminTexts(lang).models;
  const d = t.previewDialog;
  const [mobile, setMobile] = useState(false);
  const [run, setRun] = useState(0);
  const toggle = (active: boolean) => `${active ? primaryButton : ghostButton} ${small}`;

  return (
    <AdminModal
      wide
      title={fill(d.title, { name })}
      subtitle={d.text}
      closeLabel={t.close}
      onClose={onClose}
      actions={
        <>
          <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)} className={toggle(!mobile)}>{d.desktop}</button>
          <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)} className={toggle(mobile)}>{d.mobile}</button>
          <button type="button" onClick={() => setRun(run + 1)} className={`${ghostButton} ${small} text-primary`}>{d.reset}</button>
        </>
      }
    >
      <div className="mt-gutter-md flex justify-center rounded-md border border-outline-light bg-surface-lavender/40 p-gutter-sm sm:p-gutter-md">
        {/* Le modèle remplit le cadre au lieu de tout l'écran. */}
        <div className={`flex h-[65vh] w-full flex-col overflow-y-auto rounded-md transition-[max-width] duration-300 [&>*]:min-h-full! [&>*]:flex-none! ${mobile ? "max-w-[360px]" : "max-w-full"}`}>
          {imported
            ? <ImportedExperience key={`${imported.cle}-${run}`} version={imported} data={sampleData} ticketType="VIP" lang={lang} rsvp={null} className="h-full w-full" />
            : <Experience key={run} config={config} data={sampleData} lang={lang} rsvp={null} />}
        </div>
      </div>
    </AdminModal>
  );
}
