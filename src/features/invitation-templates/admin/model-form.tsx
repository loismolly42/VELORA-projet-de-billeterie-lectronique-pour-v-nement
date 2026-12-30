"use client";

import { CirclePlay } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import { resolveConfig, TEMPLATES } from "../registry";
import type { ModelRecord, ModelStatus, TemplateConfig } from "../types";
import { CardVisual } from "./card-visual";
import { PackPicker } from "./pack-picker";
import { PreviewModal } from "./preview-modal";
import { AdminModal, field, ghostButton, medium, primaryButton, small } from "./ui";

const CATEGORIES = ["MARIAGE", "ANNIVERSAIRE", "FIANCAILLES", "SOIREE_PRIVEE", "AUTRE"] as const;
// Données injectées dans tous les modèles (voir InvitationData).
const VARIABLES = ["guest_name", "event_title", "event_date", "event_location", "qr_code"];
const label = "mb-1 block font-label text-label-sm text-muted-light";

export function ModelForm({ lang, model, initialStep = 0, onClose, onSaved }: { lang: Locale; model: ModelRecord | null; initialStep?: number; onClose: () => void; onSaved: () => Promise<void> }) {
  const t = adminTexts(lang).models;
  const f = t.form;
  const [step, setStep] = useState(initialStep);
  const [name, setName] = useState(model?.nom ?? "");
  const [description, setDescription] = useState(model?.description ?? "");
  const [config, setConfig] = useState<TemplateConfig>(() => resolveConfig(model ? model.configuration : { composant: "enveloppe", categorie: "MARIAGE" }));
  const [packIds, setPackIds] = useState(model?.pack_ids ?? []);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const template = TEMPLATES[config.composant];

  async function save(statut?: ModelStatus) {
    if (!name.trim()) {
      setStep(1);
      return setError(f.nameRequired);
    }
    setBusy(true);
    setError("");
    const body = { nom: name.trim(), description: description.trim() || null, configuration: config, pack_ids: packIds, ...(statut && { statut }) };
    try {
      if (model) await apiClient.put(`/modeles-invitations/${model.id}`, body);
      else await apiClient.post("/modeles-invitations", body);
      await onSaved();
    } catch {
      setError(t.error);
      setBusy(false);
    }
  }

  return (
    <AdminModal wide title={model ? f.editTitle : f.addTitle} subtitle={f.subtitle} closeLabel={t.close} onClose={onClose}>
      <div className="mt-gutter-md flex flex-wrap gap-gutter-xs border-b border-outline-light">
        {f.steps.map((title, index) => (
          <button key={title} type="button" aria-current={step === index ? "step" : undefined} onClick={() => setStep(index)} className={`cursor-pointer border-b-2 px-gutter-md py-gutter-xs font-label text-label-md ${step === index ? "border-primary text-primary" : "border-transparent text-muted-light"}`}>
            {title}
          </button>
        ))}
      </div>

      <div className="mt-gutter-md flex flex-col gap-gutter-md">
        {step === 0 && (
          <>
            <fieldset>
              <legend className={label}>{f.design}</legend>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                {Object.entries(TEMPLATES).map(([key, item]) => {
                  const selected = key === config.composant;
                  const shown = selected ? config : resolveConfig({ composant: key });
                  return (
                    <label key={key} className={`cursor-pointer overflow-hidden rounded-md border-2 ${selected ? "border-primary" : "border-outline-light"}`}>
                      <span className="block h-44"><CardVisual config={shown} /></span>
                      <span className="flex items-center gap-gutter-sm p-gutter-sm font-body text-body-sm font-medium">
                        <input type="radio" name="design" checked={selected} onChange={() => setConfig(resolveConfig({ composant: key, categorie: config.categorie }))} className="accent-vibrant-purple" />
                        {item.label} <span className="text-muted-light">· {t.types[item.type]}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
              {template.settings.map((setting) => {
                const change = (value: string) => setConfig({ ...config, reglages: { ...config.reglages, [setting.key]: value } });
                return (
                  <label key={setting.key} className="block">
                    <span className={label}>{f.setting[setting.key as keyof typeof f.setting] ?? setting.key}</span>
                    {setting.type === "color" ? (
                      <input type="color" value={config.reglages[setting.key]} onChange={(e) => change(e.target.value)} className="h-9 w-full cursor-pointer rounded-sm border border-outline-light" />
                    ) : (
                      <select value={config.reglages[setting.key]} onChange={(e) => change(e.target.value)} className={field}>
                        {setting.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    )}
                  </label>
                );
              })}
            </div>
            <p className="font-body text-body-sm text-muted-light">{f.designNote}</p>
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
              <label className="block"><span className={label}>{f.name}</span><input maxLength={255} value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
              <label className="block">
                <span className={label}>{f.category}</span>
                <select value={config.categorie} onChange={(e) => setConfig({ ...config, categorie: e.target.value })} className={field}>
                  {CATEGORIES.map((code) => <option key={code} value={code}>{t.categories[code]}</option>)}
                </select>
              </label>
              <label className="block"><span className={label}>{f.type}</span><input readOnly value={t.types[template.type]} className={`${field} bg-surface-lavender/30`} /></label>
            </div>
            <label className="block"><span className={label}>{f.description}</span><textarea rows={2} placeholder={f.descriptionHint} value={description} onChange={(e) => setDescription(e.target.value)} className={field} /></label>
            <div className="rounded-base border border-outline-light bg-surface-lavender/25 p-gutter-md">
              <p className="mb-gutter-sm font-label text-label-md">{f.variables}</p>
              <ul className="flex flex-wrap gap-gutter-sm">
                {VARIABLES.map((v) => <li key={v} className="rounded-sm border border-outline-light bg-pure-white px-2.5 py-1 font-mono text-mono-sm">{`{{${v}}}`}</li>)}
              </ul>
            </div>
            <fieldset className="flex flex-col gap-gutter-xs">
              <legend className={label}>{f.features}</legend>
              {template.features.map((feature) => (
                <label key={feature} className="flex items-center gap-gutter-sm font-body text-body-sm">
                  <input
                    type="checkbox"
                    checked={config.fonctions.includes(feature)}
                    onChange={(e) => setConfig({ ...config, fonctions: e.target.checked ? [...config.fonctions, feature] : config.fonctions.filter((x) => x !== feature) })}
                    className="h-4 w-4 accent-vibrant-purple"
                  />
                  {f.feature[feature as keyof typeof f.feature] ?? feature}
                </label>
              ))}
            </fieldset>
            <PackPicker lang={lang} value={packIds} onChange={setPackIds} />
          </>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-between gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/30 p-gutter-md sm:flex-row">
            <div className="flex items-center gap-gutter-md">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-sm bg-very-dark-purple text-lavender"><CirclePlay size={28} aria-hidden="true" /></span>
              <div>
                <p className="font-display text-title-md">{f.previewTitle}</p>
                <p className="font-body text-body-sm text-muted-light">{f.previewText}</p>
              </div>
            </div>
            <button type="button" onClick={() => setPreview(true)} className={`${ghostButton} ${small} border-primary whitespace-nowrap text-primary`}>{f.test}</button>
          </div>
        )}
        {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
      </div>

      <div className="mt-gutter-lg flex flex-wrap justify-between gap-gutter-sm border-t border-outline-light pt-gutter-sm">
        <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
        <div className="flex flex-wrap gap-gutter-sm">
          {model ? (
            <button type="button" disabled={busy} onClick={() => void save()} className={`${primaryButton} ${medium}`}>{busy ? f.saving : f.save}</button>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={() => void save("BROUILLON")} className={`${ghostButton} ${medium}`}>{f.draft}</button>
              <button type="button" disabled={busy} onClick={() => void save("ACTIF")} className={`${primaryButton} ${medium}`}>{busy ? f.saving : f.publish}</button>
            </>
          )}
        </div>
      </div>
      {preview && <PreviewModal lang={lang} name={name.trim() || template.label} config={config} onClose={() => setPreview(false)} />}
    </AdminModal>
  );
}
