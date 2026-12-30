import { Archive, Eye, RotateCcw, Tag } from "lucide-react";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { fill } from "@/features/event-management/components/ui";
import type { ModelRecord, ModelStatus } from "../types";
import { CardVisual } from "./card-visual";
import { modelInfo } from "./model-info";
import { ghostButton, primaryButton, small, surface } from "./ui";

export const STATUS_TONE: Record<ModelStatus, string> = {
  ACTIF: "bg-success/15 text-on-success",
  BROUILLON: "bg-surface-lavender text-primary",
  INACTIF: "bg-surface-lavender text-on-surface-lavender",
  ARCHIVE: "bg-surface-lavender text-muted-light",
};

type Props = {
  model: ModelRecord;
  t: AdminTexts["models"];
  busy: boolean;
  access: string;
  onCommercial: () => void;
  onDetails: () => void;
  onPreview: () => void;
  onEdit: () => void;
  onStatus: (status: ModelStatus) => void;
  onPublishVersion: (versionId: number) => void;
};

export function ModelCard({ model, t, busy, access, onCommercial, onDetails, onPreview, onEdit, onStatus, onPublishVersion }: Props) {
  const info = modelInfo(model, t);
  const published = model.statut === "ACTIF";

  return (
    <article className={`${surface} flex flex-col justify-between overflow-hidden`}>
      <div>
        <div className="relative h-48 border-b border-outline-light">
          <button type="button" onClick={onDetails} aria-label={fill(t.details.title, { name: model.nom })} className="absolute inset-0 cursor-pointer overflow-hidden">
            <CardVisual config={model.configuration} imported={info.imported ? info.published ?? info.latest : null} />
          </button>
          <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-outline-light bg-pure-white/90 px-2 py-0.5 font-label text-label-sm">{info.typeLabel}</span>
          <span className="pointer-events-none absolute top-3 right-3 rounded-sm bg-very-dark-purple/85 px-2 py-0.5 font-mono text-mono-sm text-pure-white">v{info.version}</span>
        </div>

        <div className="flex flex-col gap-gutter-sm p-gutter-md">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="min-w-0">
              <h2 className="font-display text-title-lg break-words">
                <button type="button" onClick={onDetails} className="cursor-pointer text-left hover:text-primary">{model.nom}</button>
              </h2>
              <p className="font-body text-body-sm text-muted-light">{info.categoryLabel} • {info.style}</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap ${STATUS_TONE[model.statut] ?? STATUS_TONE.BROUILLON}`}>{t.status[model.statut] ?? model.statut}</span>
          </div>
          <dl className="grid grid-cols-2 gap-gutter-xs border-t border-outline-light/70 pt-gutter-xs font-body text-body-sm">
            <div>
              <dt className="font-label text-label-sm text-muted-light">{t.usage}</dt>
              <dd className="font-semibold tabular-nums">{fill(t.invitations, { n: info.uses })}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-muted-light">{t.access}</dt>
              <dd className="font-medium break-words text-primary">{access}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-light/60 bg-surface-lavender/20 px-gutter-md pt-gutter-xs pb-gutter-md">
        <button type="button" disabled={!info.known} onClick={onPreview} className={`${primaryButton} ${small}`}><Eye size={14} aria-hidden="true" /> {t.preview}</button>
        <button type="button" onClick={onEdit} className={`${ghostButton} ${small}`}>{t.edit}</button>
        {/* Modèle importé : on publie une version précise, puis on publie ou dépublie le modèle. */}
        {info.pending?.id !== undefined && (
          <button type="button" disabled={busy} onClick={() => onPublishVersion(info.pending!.id!)} className={`${ghostButton} ${small} border-primary text-primary`}>{fill(t.versions.publish, { n: info.pending.numero })}</button>
        )}
        {(published || (info.imported ? info.published : info.known)) && (
          <button type="button" disabled={busy} onClick={() => onStatus(published ? "INACTIF" : "ACTIF")} className={`${ghostButton} ${small}`}>{published ? t.unpublish : t.publish}</button>
        )}
        <button type="button" onClick={onCommercial} className={`${ghostButton} ${small} text-primary`}><Tag size={14} aria-hidden="true" /> {t.commercial}</button>
        {model.statut === "ARCHIVE" ? (
          <button type="button" disabled={busy} onClick={() => onStatus("BROUILLON")} className={`${ghostButton} ${small} ml-auto text-muted-light`}><RotateCcw size={14} aria-hidden="true" /> {t.restore}</button>
        ) : (
          <button type="button" disabled={busy} onClick={() => onStatus("ARCHIVE")} className={`${ghostButton} ${small} ml-auto text-muted-light hover:border-error/40 hover:text-error`}><Archive size={14} aria-hidden="true" /> {t.archive}</button>
        )}
      </div>
    </article>
  );
}
