"use client";

import { useState, type FormEvent } from "react";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import type { ModelRecord } from "../types";
import { PackPicker } from "./pack-picker";
import { AdminModal, field, ghostButton, medium, primaryButton } from "./ui";

const CATEGORIES = ["MARIAGE", "ANNIVERSAIRE", "FIANCAILLES", "SOIREE_PRIVEE", "AUTRE"] as const;
const label = "mb-1 block font-label text-label-sm text-muted-light";

/** Modèle importé : le design vient de l'archive, seule sa fiche se modifie ici. */
export function ImportedForm({ lang, model, onClose, onSaved }: { lang: Locale; model: ModelRecord; onClose: () => void; onSaved: () => Promise<void> }) {
  const t = adminTexts(lang).models;
  const f = t.form;
  const [name, setName] = useState(model.nom);
  const [description, setDescription] = useState(model.description ?? "");
  const [category, setCategory] = useState(model.configuration?.categorie ?? "AUTRE");
  const [packIds, setPackIds] = useState(model.pack_ids ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError(f.nameRequired);
    setBusy(true);
    try {
      await apiClient.put(`/modeles-invitations/${model.id}`, {
        nom: name.trim(), description: description.trim() || null, configuration: { categorie: category }, pack_ids: packIds,
      });
      await onSaved();
    } catch {
      setError(t.error);
      setBusy(false);
    }
  }

  return (
    <AdminModal title={f.editTitle} subtitle={t.versions.editNote} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={(event) => void save(event)} className="mt-gutter-md flex flex-col gap-gutter-md">
        <label className="block"><span className={label}>{f.name}</span><input maxLength={255} value={name} onChange={(e) => setName(e.target.value)} className={field} /></label>
        <label className="block">
          <span className={label}>{f.category}</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
            {CATEGORIES.map((code) => <option key={code} value={code}>{t.categories[code]}</option>)}
          </select>
        </label>
        <label className="block"><span className={label}>{f.description}</span><textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={field} /></label>
        <PackPicker lang={lang} value={packIds} onChange={setPackIds} />
        {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
        <div className="flex justify-between gap-gutter-sm border-t border-outline-light pt-gutter-sm">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
          <button type="submit" disabled={busy} className={`${primaryButton} ${medium}`}>{busy ? f.saving : f.save}</button>
        </div>
      </form>
    </AdminModal>
  );
}
