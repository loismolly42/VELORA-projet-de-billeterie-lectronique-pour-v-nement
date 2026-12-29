"use client";

import { Info } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { fill } from "@/features/event-management/components/ui";
import type { ModelRecord } from "../types";
import { VersionList, type VersionRecord } from "./version-list";
import { modelInfo } from "./model-info";
import { AdminModal, ghostButton, medium, primaryButton } from "./ui";

export type DatedModel = ModelRecord & { created_at?: string; updated_at?: string };

export function DetailsModal({ lang, model, onClose, onArchive, onRemove, onPreviewVersion, onPublishVersion, onImportVersion }: {
  lang: Locale; model: DatedModel; onClose: () => void; onArchive: () => void; onRemove: () => void;
  onPreviewVersion: (version: VersionRecord) => void; onPublishVersion: (version: VersionRecord) => void; onImportVersion: () => void;
}) {
  const t = adminTexts(lang).models;
  const d = t.details;
  const info = modelInfo(model, t);
  const [confirm, setConfirm] = useState(false);
  const day = (value?: string) => (value ? new Date(value).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
  const facts = [
    [d.uses, fill(t.invitations, { n: info.uses })],
    [t.access, model.statut === "ACTIF" ? t.everyone : t.nobody],
    [d.created, day(model.created_at)],
    [d.updated, day(model.updated_at)],
  ];

  return (
    <AdminModal title={fill(d.title, { name: model.nom })} subtitle={fill(d.sub, { category: info.categoryLabel, type: info.typeLabel, version: info.version })} closeLabel={t.close} onClose={onClose}>
      <div className="mt-gutter-md flex flex-col gap-gutter-md">
        <p className="rounded-base border border-outline-light bg-surface-lavender/30 p-gutter-sm font-body text-body-sm break-words">{model.description || d.noDescription}</p>
        <dl className="grid grid-cols-2 gap-gutter-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-base border border-outline-light p-gutter-sm">
              <dt className="font-label text-label-sm text-muted-light">{label}</dt>
              <dd className="mt-0.5 font-body text-body-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {info.imported && <VersionList lang={lang} model={model} onPreview={onPreviewVersion} onPublish={onPublishVersion} onImport={onImportVersion} />}
        <p className="flex items-start gap-gutter-xs rounded-base border border-outline-light bg-surface-lavender/50 p-gutter-sm font-body text-body-sm">
          <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" /> {d.versioning}
        </p>
      </div>
      <div className="mt-gutter-lg flex flex-wrap justify-between gap-gutter-sm border-t border-outline-light pt-gutter-sm">
        <div className="flex flex-wrap gap-gutter-sm">
          {model.statut !== "ARCHIVE" && <button type="button" onClick={onArchive} className={`${ghostButton} ${medium} border-error/40 text-error`}>{t.archive}</button>}
          {!info.uses && (
            <button type="button" onClick={() => (confirm ? onRemove() : setConfirm(true))} className={`${ghostButton} ${medium} border-error/40 text-error`}>{confirm ? d.confirmRemove : d.remove}</button>
          )}
        </div>
        <button type="button" onClick={onClose} className={`${primaryButton} ${medium}`}>{t.close}</button>
      </div>
    </AdminModal>
  );
}
