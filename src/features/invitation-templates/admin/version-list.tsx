"use client";

import { Eye, FileUp } from "lucide-react";
import { useEffect, useState } from "react";
import { fill } from "@/features/event-management/components/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import type { ImportedVersion, ModelRecord } from "../types";
import { ghostButton, small } from "./ui";

export type VersionRecord = ImportedVersion & { id: number; publiee_le: string | null; created_at: string };

/** Versions d'un modèle importé. Une version n'est jamais modifiée. */
export function VersionList({ lang, model, onPreview, onPublish, onImport }: {
  lang: Locale; model: ModelRecord; onPreview: (version: VersionRecord) => void; onPublish: (version: VersionRecord) => void; onImport: () => void;
}) {
  const t = adminTexts(lang).models;
  const v = t.versions;
  const [versions, setVersions] = useState<VersionRecord[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiClient.get<{ data: VersionRecord[] }>(`/modeles-invitations/${model.id}/versions`)
      .then((response) => setVersions(response.data.data), () => setFailed(true));
  }, [model.id]);

  const day = (value: string) => new Date(value).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <section aria-label={v.title} className="rounded-base border border-outline-light p-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h3 className="font-label text-label-md">{v.title}</h3>
        <button type="button" onClick={onImport} className={`${ghostButton} ${small} text-primary`}><FileUp size={14} aria-hidden="true" /> {v.add}</button>
      </div>
      {failed && <p role="alert" className="mt-gutter-xs font-body text-body-sm text-error">{v.loadError}</p>}
      {!versions && !failed && <p role="status" className="mt-gutter-xs font-body text-body-sm">{t.loading}</p>}
      <ul className="mt-gutter-xs divide-y divide-outline-light">
        {versions?.map((version) => {
          const current = version.numero === model.version_publiee?.numero;
          return (
            <li key={version.id} className="flex flex-wrap items-center gap-gutter-xs py-gutter-xs font-body text-body-sm">
              <span className="font-semibold">v{version.numero}</span>
              <span className="text-muted-light">{day(version.created_at)}</span>
              {current && <span className="rounded-full bg-success/15 px-2 py-0.5 font-label text-label-sm text-on-success">{v.current}</span>}
              <span className="ml-auto flex gap-gutter-xs">
                <button type="button" onClick={() => onPreview(version)} aria-label={fill(v.previewLabel, { n: version.numero })} className={`${ghostButton} ${small}`}><Eye size={14} aria-hidden="true" /> {t.preview}</button>
                {!current && <button type="button" onClick={() => onPublish(version)} className={`${ghostButton} ${small}`}>{fill(v.publish, { n: version.numero })}</button>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
