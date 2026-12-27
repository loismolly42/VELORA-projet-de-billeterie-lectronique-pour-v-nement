"use client";

import { Archive, Eye, EyeOff, Gem, Pencil, Plus, RotateCcw, Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { gradientButton } from "@/components/organizer/shell-frame";
import { fetchAll } from "@/features/event-management/api";
import { Badge, card, fill, Field, input, Modal, Notice, outlineButton, smallButton } from "@/features/event-management/components/ui";
import { LogoutButton } from "@/features/identity/components/logout-button";
import type { Locale } from "@/i18n/config";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { apiClient } from "@/lib/api/client";
import { sampleData } from "../data";
import { PreviewDialog } from "../experience";
import { resolveConfig, TEMPLATES } from "../registry";
import { Thumbnail } from "../thumbnail";
import type { ModelRecord, ModelStatus, TemplateConfig } from "../types";

const CATEGORIES = ["MARIAGE", "ANNIVERSAIRE", "FIANCAILLES", "SOIREE_PRIVEE", "AUTRE"] as const;

export function ModelsScreen({ lang, logout, loggingOut }: { lang: Locale; logout: string; loggingOut: string }) {
  const texts = templateTexts(lang);
  const t = texts.admin;
  const [models, setModels] = useState<ModelRecord[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<ModelRecord | "new" | null>(null);
  const [preview, setPreview] = useState<TemplateConfig | null>(null);
  const [removing, setRemoving] = useState<ModelRecord | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);

  const reload = useCallback(
    () => fetchAll<ModelRecord>("/modeles-invitations").then((items) => { setModels(items); setFailed(false); }, () => setFailed(true)),
    [],
  );
  useEffect(() => { void reload(); }, [reload]);

  async function setStatus(model: ModelRecord, statut: ModelStatus) {
    try {
      await apiClient.put(`/modeles-invitations/${model.id}`, { statut });
      await reload();
      setNotice({ message: t.saved });
    } catch {
      setNotice({ message: t.error, error: true });
    }
  }

  async function remove(model: ModelRecord) {
    setRemoving(null);
    try {
      await apiClient.delete(`/modeles-invitations/${model.id}`);
      await reload();
      setNotice({ message: t.removed });
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status;
      setNotice({ message: status === 409 ? t.inUse : t.error, error: true });
    }
  }

  return (
    <div className="flex flex-1 flex-col bg-light-lavender text-on-surface-light">
      <header className="flex items-center justify-between gap-gutter-md bg-very-dark-purple px-page-margin py-gutter-md text-pure-white">
        <span className="inline-flex items-center gap-gutter-xs font-display text-headline-md"><Gem size={20} aria-hidden="true" /> VELORA</span>
        <LogoutButton lang={lang} label={logout} pendingLabel={loggingOut} />
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-gutter-lg p-page-margin">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div>
            <h1 className="font-display text-headline-lg">{t.title}</h1>
            <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
          </div>
          <button type="button" onClick={() => setEditing("new")} className={gradientButton}><Plus size={18} aria-hidden="true" /> {t.add}</button>
        </div>

        {notice && <Notice {...notice} closeLabel={t.close} onClose={() => setNotice(null)} />}
        {failed && (
          <div role="alert" className="flex items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span>{t.loadError}</span>
            <button type="button" onClick={() => void reload()} className={smallButton}>{t.retry}</button>
          </div>
        )}
        {!models && !failed && <p role="status">{t.loading}</p>}
        {models?.length === 0 && <p className={`${card} text-center`}>{t.empty}</p>}

        <ul className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
          {models?.map((model) => {
            const known = Boolean(model.configuration?.composant && TEMPLATES[model.configuration.composant]);
            return (
              <li key={model.id} className="flex flex-col overflow-hidden rounded-lg border border-outline-light bg-pure-white shadow-sm">
                <Thumbnail config={model.configuration} />
                <div className="flex flex-1 flex-col gap-gutter-sm p-gutter-md">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <h2 className="font-title text-title-md break-words">{model.nom}</h2>
                    <Badge tone={model.statut === "ACTIF" ? "solid" : "outline"}>{t.status[model.statut] ?? model.statut}</Badge>
                  </div>
                  <p className="font-body text-body-sm text-muted-light">
                    {known ? TEMPLATES[model.configuration!.composant].label : t.unknown} • {fill(t.used, { n: model.invitations_count ?? 0 })}
                  </p>
                  {model.description && <p className="font-body text-body-sm break-words">{model.description}</p>}
                  <div className="mt-auto flex flex-wrap gap-gutter-xs">
                    <button type="button" disabled={!known} onClick={() => setPreview(model.configuration)} className={smallButton}><Eye size={14} className="inline" aria-hidden="true" /> {t.preview}</button>
                    <button type="button" onClick={() => setEditing(model)} className={smallButton}><Pencil size={14} className="inline" aria-hidden="true" /> {t.modify}</button>
                    {model.statut === "ACTIF" ? (
                      <button type="button" onClick={() => void setStatus(model, "INACTIF")} className={smallButton}><EyeOff size={14} className="inline" aria-hidden="true" /> {t.unpublish}</button>
                    ) : model.statut === "ARCHIVE" ? (
                      <button type="button" onClick={() => void setStatus(model, "BROUILLON")} className={smallButton}><RotateCcw size={14} className="inline" aria-hidden="true" /> {t.restore}</button>
                    ) : (
                      <button type="button" disabled={!known} onClick={() => void setStatus(model, "ACTIF")} className={smallButton}><Send size={14} className="inline" aria-hidden="true" /> {t.publish}</button>
                    )}
                    {model.statut !== "ARCHIVE" && <button type="button" onClick={() => void setStatus(model, "ARCHIVE")} className={smallButton}><Archive size={14} className="inline" aria-hidden="true" /> {t.archive}</button>}
                    {!model.invitations_count && <button type="button" onClick={() => setRemoving(model)} className={`${smallButton} text-error`}><Trash2 size={14} className="inline" aria-hidden="true" /> {t.remove}</button>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      {editing && (
        <ModelForm
          lang={lang}
          model={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onPreview={setPreview}
          preview={preview}
          onSaved={async () => { setEditing(null); await reload(); setNotice({ message: t.saved }); }}
        />
      )}
      {preview && !editing && <PreviewDialog config={preview} data={sampleData} lang={lang} closeLabel={t.close} onClose={() => setPreview(null)} />}
      {removing && (
        <Modal title={fill(t.removeTitle, { name: removing.nom })} closeLabel={t.close} onClose={() => setRemoving(null)}>
          <p>{t.removeText}</p>
          <div className="flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setRemoving(null)} className={smallButton}>{t.cancel}</button>
            <button type="button" onClick={() => void remove(removing)} className="cursor-pointer rounded-full bg-error px-gutter-md py-2.5 font-label text-label-md text-on-error">{t.remove}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

type FormProps = {
  lang: Locale;
  model: ModelRecord | null;
  preview: TemplateConfig | null;
  onPreview: (config: TemplateConfig | null) => void;
  onClose: () => void;
  onSaved: () => Promise<void>;
};

function ModelForm({ lang, model, preview, onPreview, onClose, onSaved }: FormProps) {
  const texts = templateTexts(lang);
  const t = texts.admin;
  const [name, setName] = useState(model?.nom ?? "");
  const [description, setDescription] = useState(model?.description ?? "");
  const [config, setConfig] = useState<TemplateConfig>(() =>
    model ? resolveConfig(model.configuration) : resolveConfig({ composant: "enveloppe", categorie: "MARIAGE" }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const template = TEMPLATES[config.composant];

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const body = { nom: name.trim(), description: description.trim() || null, configuration: config };
    try {
      if (model) await apiClient.put(`/modeles-invitations/${model.id}`, body);
      else await apiClient.post("/modeles-invitations", { ...body, statut: "BROUILLON" });
      await onSaved();
    } catch {
      setError(t.error);
      setBusy(false);
    }
  }

  return (
    <Modal title={model ? t.edit : t.add} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={save} className="flex flex-col gap-gutter-md">
        {!model && <p className="font-body text-body-sm text-muted-light">{t.draftNote}</p>}
        <Field label={t.name}><input required maxLength={255} value={name} onChange={(e) => setName(e.target.value)} className={input} /></Field>
        <Field label={t.description}><textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className={input} /></Field>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <Field label={t.design}>
            <select value={config.composant} onChange={(e) => setConfig(resolveConfig({ composant: e.target.value, categorie: config.categorie }))} className={input}>
              {Object.entries(TEMPLATES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
            </select>
          </Field>
          <Field label={t.category}>
            <select value={config.categorie} onChange={(e) => setConfig({ ...config, categorie: e.target.value })} className={input}>
              {CATEGORIES.map((code) => <option key={code} value={code}>{texts.library.categories[code]}</option>)}
            </select>
          </Field>
          {template.settings.map((setting) => {
            const change = (value: string) => setConfig({ ...config, reglages: { ...config.reglages, [setting.key]: value } });
            return (
              <Field key={setting.key} label={t.setting[setting.key as keyof typeof t.setting] ?? setting.key}>
                {setting.type === "color" ? (
                  <input type="color" value={config.reglages[setting.key]} onChange={(e) => change(e.target.value)} className="h-11 w-full cursor-pointer rounded-base border border-outline-light" />
                ) : (
                  <select value={config.reglages[setting.key]} onChange={(e) => change(e.target.value)} className={input}>
                    {setting.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                )}
              </Field>
            );
          })}
        </div>
        <fieldset className="flex flex-col gap-gutter-xs">
          <legend className="pb-gutter-xs font-label text-label-md">{t.features}</legend>
          {template.features.map((feature) => (
            <label key={feature} className="flex items-center gap-gutter-sm font-body text-body-sm">
              <input
                type="checkbox"
                checked={config.fonctions.includes(feature)}
                onChange={(e) => setConfig({ ...config, fonctions: e.target.checked ? [...config.fonctions, feature] : config.fonctions.filter((f) => f !== feature) })}
                className="h-4 w-4 accent-vibrant-purple"
              />
              {t.feature[feature as keyof typeof t.feature] ?? feature}
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
        <div className="flex flex-wrap justify-end gap-gutter-sm">
          <button type="button" onClick={() => onPreview(config)} className={outlineButton}><Eye size={16} aria-hidden="true" /> {t.preview}</button>
          <button type="submit" disabled={busy || !name.trim()} className={gradientButton}>{busy ? t.saving : t.save}</button>
        </div>
      </form>
      {preview && <PreviewDialog config={preview} data={sampleData} lang={lang} closeLabel={t.close} onClose={() => onPreview(null)} />}
    </Modal>
  );
}
