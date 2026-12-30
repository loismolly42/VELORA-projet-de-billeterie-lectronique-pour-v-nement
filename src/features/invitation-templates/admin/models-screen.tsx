"use client";

import {
  Brush, CircleCheck, ClipboardList, FilePen, FileUp, Hourglass, Inbox, LayoutGrid, PencilRuler, Plus, Search, SwatchBook, type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { fetchAll } from "@/features/event-management/api";
import { fill, Notice } from "@/features/event-management/components/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import type { Pack } from "@/features/event-management/types";
import { apiClient } from "@/lib/api/client";
import type { ImportedVersion, ModelStatus } from "../types";
import { DetailsModal, type DatedModel } from "./details-modal";
import { ImportModal } from "./import-modal";
import { ImportedForm } from "./imported-form";
import { ModelCard } from "./model-card";
import { ModelForm } from "./model-form";
import { accessLabel, modelInfo } from "./model-info";
import { PreviewModal } from "./preview-modal";
import { field, ghostButton, medium, primaryButton, small, surface } from "./ui";

const PER_PAGE = 6;
type Tab = "library" | "requests" | "creations";
const NO_FILTER = { search: "", category: "", type: "", status: "", offer: "" };

/** Début du trimestre en cours, pour compter les ajouts récents. */
const quarterStart = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - (now.getMonth() % 3), 1);
};

export function ModelsScreen({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).models;
  const [models, setModels] = useState<DatedModel[] | null>(null);
  const [packs, setPacks] = useState<Pack[]>([]);
  // La fiche s'ouvre sur les informations quand on vient du bouton « Commercial ».
  const [editStep, setEditStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("library");
  const [filters, setFilters] = useState(NO_FILTER);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<DatedModel | "new" | null>(null);
  const [importing, setImporting] = useState<DatedModel | "new" | null>(null);
  const [preview, setPreview] = useState<{ model: DatedModel; version?: ImportedVersion | null } | null>(null);
  const [details, setDetails] = useState<DatedModel | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);

  const reload = useCallback(
    () => fetchAll<DatedModel>("/modeles-invitations").then((items) => { setModels(items); setFailed(false); }, () => setFailed(true)),
    [],
  );
  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => { fetchAll<Pack>("/packs").then(setPacks, () => setPacks([])); }, []);

  async function act(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    try {
      await action();
      await reload();
      setNotice({ message });
    } catch (error) {
      const code = (error as { response?: { status?: number } }).response?.status;
      setNotice({ message: code === 409 ? t.inUse : t.error, error: true });
    }
    setBusy(false);
  }

  const setStatus = (model: DatedModel, statut: ModelStatus) => act(() => apiClient.put(`/modeles-invitations/${model.id}`, { statut }), t.saved);

  const publishVersion = (model: DatedModel, versionId: number) =>
    act(() => apiClient.post(`/modeles-invitations/${model.id}/versions/${versionId}/publier`), t.versions.published);

  /** Après l'envoi : la liste est rechargée, puis la nouvelle version s'ouvre en aperçu. */
  async function imported(modelId: number) {
    const items = await fetchAll<DatedModel>("/modeles-invitations").catch(() => null);
    setImporting(null);
    if (!items) return void reload();
    setModels(items);
    setNotice({ message: t.import.done });
    const model = items.find((item) => item.id === modelId);
    if (model) setPreview({ model, version: model.derniere_version });
  }

  const filter = (patch: Partial<typeof NO_FILTER>) => { setFilters({ ...filters, ...patch }); setPage(1); };
  const filtered = (models ?? []).filter((model) => {
    const info = modelInfo(model, t);
    return model.nom.toLocaleLowerCase().includes(filters.search.trim().toLocaleLowerCase())
      && (!filters.category || info.category === filters.category)
      && (!filters.type || info.type === filters.type)
      && (!filters.status || model.statut === filters.status)
      && (!filters.offer || Boolean(model.pack_ids?.includes(Number(filters.offer))));
  });
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const total = models?.length ?? 0;
  const published = models?.filter((m) => m.statut === "ACTIF").length ?? 0;
  const recent = models?.filter((m) => m.created_at && new Date(m.created_at) >= quarterStart()).length ?? 0;
  const value = (n: number) => (models ? n : "—");

  const stats: { label: string; value: ReactNode; note: string; icon: LucideIcon; tone?: string }[] = [
    { label: t.stats.total, value: value(total), note: fill(t.stats.quarter, { n: recent }), icon: SwatchBook },
    { label: t.stats.published, value: value(published), note: fill(t.stats.share, { n: (total ? (published / total) * 100 : 0).toLocaleString(lang, { maximumFractionDigits: 1 }) }), icon: CircleCheck, tone: "bg-success/15 text-on-success" },
    { label: t.stats.drafts, value: value(models?.filter((m) => m.statut === "BROUILLON").length ?? 0), note: t.stats.draftsNote, icon: FilePen },
    { label: t.stats.requests, value: "—", note: t.stats.soon, icon: Hourglass },
    { label: t.stats.creations, value: "—", note: t.stats.soon, icon: Brush },
  ];
  const tabs: { key: Tab; label: string; icon: LucideIcon; count?: number }[] = [
    { key: "library", label: t.tabs.library, icon: LayoutGrid, count: models?.length },
    { key: "requests", label: t.tabs.requests, icon: Inbox },
    { key: "creations", label: t.tabs.creations, icon: PencilRuler },
  ];

  const select = (label: string, all: string, current: string, options: Record<string, string>, onChange: (v: string) => void) => (
    <select aria-label={label} value={current} onChange={(e) => onChange(e.target.value)} className={`${field} sm:w-auto!`}>
      <option value="">{all}</option>
      {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
  );

  const empty = (title: string, text: string) => (
    <div className="p-gutter-xl text-center">
      <SwatchBook size={32} aria-hidden="true" className="mx-auto text-muted-light" />
      <p className="mt-gutter-sm font-display text-title-lg">{title}</p>
      <p className="mt-1 font-body text-body-sm text-muted-light">{text}</p>
    </div>
  );

  return (
    <>
      <section className="flex flex-col gap-gutter-md xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-2xl">
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg">{t.title}</h1>
          <p className="mt-1 font-body text-body-md text-muted-light">{t.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button type="button" onClick={() => setTab("requests")} className={`${ghostButton} ${medium} rounded-base!`}><ClipboardList size={16} aria-hidden="true" className="text-primary" /> {t.seeRequests}</button>
          <button type="button" onClick={() => setEditing("new")} className={`${ghostButton} ${medium} rounded-base!`}><Plus size={16} aria-hidden="true" className="text-primary" /> {t.add}</button>
          <button type="button" onClick={() => setImporting("new")} className={`${primaryButton} ${medium} rounded-base!`}><FileUp size={16} aria-hidden="true" /> {t.import.button}</button>
        </div>
      </section>

      {notice && <Notice {...notice} closeLabel={t.close} onClose={() => setNotice(null)} />}
      {failed && (
        <div role="alert" className="flex items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
          <span>{t.loadError}</span>
          <button type="button" onClick={() => void reload()} className={`${ghostButton} ${small}`}>{t.retry}</button>
        </div>
      )}

      <section aria-label={t.stats.label} className="grid grid-cols-2 gap-gutter-md md:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <article key={label} className={`${surface} flex flex-col gap-1.5 p-gutter-md`}>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-muted-light">{label}</span>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-base ${tone ?? "bg-surface-lavender text-primary"}`}><Icon size={16} aria-hidden="true" /></span>
            </div>
            <p className="font-display text-headline-md tabular-nums">{value}</p>
            <p className="mt-auto font-body text-body-sm text-muted-light">{note}</p>
          </article>
        ))}
      </section>

      <nav aria-label={t.tabs.label} className={`${surface} flex flex-wrap items-center gap-1.5 p-1.5`}>
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`inline-flex cursor-pointer items-center gap-gutter-xs rounded-sm px-gutter-md py-gutter-xs font-label text-label-md ${tab === key ? "bg-primary text-pure-white" : "text-muted-light hover:bg-surface-lavender/40"}`}>
            <Icon size={16} aria-hidden="true" /> {label}
            {count !== undefined && <span className={`rounded-full px-2 py-0.5 font-mono text-mono-sm ${tab === key ? "bg-pure-white/20" : "bg-surface-lavender text-primary"}`}>{count}</span>}
          </button>
        ))}
      </nav>

      {tab === "library" && (
        <>
          <section className={`${surface} flex flex-col gap-gutter-sm p-gutter-md xl:flex-row xl:items-center`}>
            <div className="relative min-w-0 flex-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-light" />
              <input type="search" value={filters.search} onChange={(e) => filter({ search: e.target.value })} placeholder={t.search} aria-label={t.searchLabel} className={`${field} bg-surface-lavender/30! pl-9!`} />
            </div>
            <div className="grid grid-cols-2 gap-gutter-xs sm:flex sm:flex-wrap sm:items-center">
              {select(t.categoryFilter, t.allCategories, filters.category, t.categories, (category) => filter({ category }))}
              {select(t.typeFilter, t.allTypes, filters.type, t.types, (type) => filter({ type }))}
              {select(t.offerFilter, t.allOffers, filters.offer, Object.fromEntries(packs.map((pack) => [String(pack.id), pack.nom])), (offer) => filter({ offer }))}
              {select(t.statusFilter, t.allStatuses, filters.status, t.status, (status) => filter({ status }))}
            </div>
          </section>

          {!models && !failed && <p role="status">{t.loading}</p>}
          {models && filtered.length === 0 && <div className={surface}>{empty(t.emptyTitle, total ? t.emptyText : t.emptyCatalogue)}</div>}

          <section aria-label={t.catalogue} className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
            {shown.map((model) => (
              <ModelCard
                key={model.id}
                model={model}
                t={t}
                busy={busy}
                onDetails={() => setDetails(model)}
                onPreview={() => { const info = modelInfo(model, t); setPreview({ model, version: info.latest }); }}
                access={accessLabel(model, packs, t)}
                onEdit={() => { setEditStep(0); setEditing(model); }}
                onCommercial={() => { setEditStep(1); setEditing(model); }}
                onStatus={(status) => void setStatus(model, status)}
                onPublishVersion={(versionId) => void publishVersion(model, versionId)}
              />
            ))}
          </section>

          {filtered.length > 0 && (
            <div className={`${surface} flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm`}>
              <p className="font-body text-body-sm text-muted-light">{fill(t.showing, { range: `${(current - 1) * PER_PAGE + 1}–${(current - 1) * PER_PAGE + shown.length}`, total: filtered.length })}</p>
              <div className="flex flex-wrap items-center gap-1">
                <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className={`${ghostButton} px-2.5 py-1 text-label-sm`}>{t.previous}</button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" aria-current={n === current ? "page" : undefined} onClick={() => setPage(n)} className={`${n === current ? primaryButton : ghostButton} px-2.5 py-1 text-label-sm`}>{n}</button>
                ))}
                <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className={`${ghostButton} px-2.5 py-1 text-label-sm`}>{t.next}</button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === "requests" && (
        <section className={`${surface} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-outline-light bg-surface-lavender/40 font-label text-label-sm tracking-wider text-muted-light uppercase">
                  {t.requests.columns.map((column) => <th key={column} className="px-4 py-3 whitespace-nowrap">{column}</th>)}
                </tr>
              </thead>
            </table>
          </div>
          {empty(t.requests.emptyTitle, t.requests.emptyText)}
        </section>
      )}

      {tab === "creations" && <div className={surface}>{empty(t.creations.emptyTitle, t.creations.emptyText)}</div>}

      {editing && editing !== "new" && modelInfo(editing, t).imported && (
        <ImportedForm lang={lang} model={editing} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await reload(); setNotice({ message: t.saved }); }} />
      )}
      {editing && (editing === "new" || !modelInfo(editing, t).imported) && (
        <ModelForm
          lang={lang}
          model={editing === "new" ? null : editing}
          initialStep={editStep}
          onClose={() => setEditing(null)}
          onSaved={async () => { setEditing(null); await reload(); setNotice({ message: t.saved }); }}
        />
      )}
      {details && (
        <DetailsModal
          lang={lang}
          model={details}
          access={accessLabel(details, packs, t)}
          onClose={() => setDetails(null)}
          onArchive={() => { setDetails(null); void setStatus(details, "ARCHIVE"); }}
          onRemove={() => { setDetails(null); void act(() => apiClient.delete(`/modeles-invitations/${details.id}`), t.removed); }}
          onPreviewVersion={(version) => setPreview({ model: details, version })}
          onPublishVersion={(version) => { setDetails(null); void publishVersion(details, version.id); }}
          onImportVersion={() => { setDetails(null); setImporting(details); }}
        />
      )}
      {importing && <ImportModal lang={lang} model={importing === "new" ? undefined : importing} onClose={() => setImporting(null)} onImported={imported} />}
      {preview && <PreviewModal lang={lang} name={preview.model.nom} config={modelInfo(preview.model, t).config} imported={preview.version} onClose={() => setPreview(null)} />}
    </>
  );
}
