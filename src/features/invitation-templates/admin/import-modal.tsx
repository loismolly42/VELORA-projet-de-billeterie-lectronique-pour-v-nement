"use client";

import { FolderArchive } from "lucide-react";
import { useState, type FormEvent } from "react";
import { fill } from "@/features/event-management/components/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import { parseApiError } from "@/lib/api/errors";
import type { ModelRecord } from "../types";
import { AdminModal, ghostButton, medium, primaryButton } from "./ui";

// Limite appliquée par le serveur (config/modeles.php).
const MAX_BYTES = 25 * 1024 * 1024;
const PACKAGE = ["manifest.json", "index.html", "style.css", "script.js", "velora.js", "assets/", "miniature.png"];

/** Sans `model` : nouveau modèle en brouillon. Avec : nouvelle version de ce modèle. */
export function ImportModal({ lang, model, onClose, onImported }: {
  lang: Locale; model?: ModelRecord; onClose: () => void; onImported: (modelId: number) => Promise<void>;
}) {
  const t = adminTexts(lang).models;
  const i = t.import;
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!file) return setErrors([i.choose]);
    if (file.size > MAX_BYTES) return setErrors([i.tooBig]);
    setBusy(true);
    setErrors([]);
    const body = new FormData();
    body.append("archive", file);
    try {
      const url = model ? `/modeles-invitations/${model.id}/versions` : "/modeles-invitations/import";
      // « multipart/form-data » : le navigateur ajoute lui-même la frontière.
      const response = await apiClient.post<{ data: { id: number } }>(url, body, { headers: { "Content-Type": "multipart/form-data" } });
      await onImported(model?.id ?? response.data.data.id);
    } catch (error) {
      const info = parseApiError(error);
      const details = Object.values(info.fieldErrors).flat();
      setErrors(info.status === 413 ? [i.tooBig] : details.length ? details : [info.message ?? t.error]);
      setBusy(false);
    }
  }

  return (
    <AdminModal title={model ? fill(i.versionTitle, { name: model.nom }) : i.title} subtitle={model ? i.versionSubtitle : i.subtitle} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={(event) => void send(event)}>
        <div className="mt-gutter-md flex flex-col gap-gutter-md">
          <label className="flex cursor-pointer flex-col items-center gap-gutter-sm rounded-md border-2 border-dashed border-outline-light bg-surface-lavender/20 p-gutter-lg text-center focus-within:border-primary">
            <FolderArchive size={32} aria-hidden="true" className="text-primary" />
            <span className="font-body text-body-sm font-medium">{i.file}</span>
            <input type="file" accept=".zip" disabled={busy} onChange={(e) => { setFile(e.target.files?.[0] ?? null); setErrors([]); }} className="max-w-full cursor-pointer font-body text-body-sm" />
          </label>
          {busy && <p role="status" className="font-body text-body-sm text-primary">{i.sending}</p>}
          {errors.length > 0 && (
            <div role="alert" className="rounded-base border border-error/40 bg-error/10 p-gutter-sm font-body text-body-sm text-error">
              <p className="font-semibold">{i.refused}</p>
              <ul className="mt-1 list-disc pl-5 break-words">
                {errors.map((message) => <li key={message}>{message}</li>)}
              </ul>
            </div>
          )}
          <div>
            <p className="mb-gutter-xs font-label text-label-md">{i.expected}</p>
            <ul className="flex flex-wrap gap-gutter-sm">
              {PACKAGE.map((name) => <li key={name} className="rounded-sm border border-outline-light px-2.5 py-1 font-mono text-mono-sm">{name}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-gutter-lg flex justify-end gap-gutter-sm border-t border-outline-light pt-gutter-sm">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
          <button type="submit" disabled={busy || !file} className={`${primaryButton} ${medium}`}>{i.submit}</button>
        </div>
      </form>
    </AdminModal>
  );
}
