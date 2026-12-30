"use client";

import { useState, type FormEvent } from "react";
import { AdminModal, field, ghostButton, medium, primaryButton } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { parseApiError } from "@/lib/api/errors";
import { updateEvent } from "../api";
import { fill } from "../components/ui";
import { isCancelled } from "../dates";
import type { SheetEvent } from "./data";

type Props = { t: AdminTexts["sheet"]; event: SheetEvent; onClose: () => void; onSaved: (message: string) => unknown };

function useSave(t: Props["t"], id: number, onSaved: Props["onSaved"]) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(payload: Record<string, unknown>, done: string) {
    setBusy(true);
    setError("");
    try {
      await updateEvent(id, payload);
      await onSaved(done);
    } catch (cause) {
      const { fieldErrors } = parseApiError(cause);
      setError(Object.values(fieldErrors)[0]?.[0] ?? t.error);
      setBusy(false);
    }
  }

  const alert = error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>;
  return { busy, send, setError, alert };
}

/** Informations qu'un administrateur peut corriger. */
export function EditEventDialog({ t, event, onClose, onSaved }: Props) {
  const { busy, send, setError, alert } = useSave(t, event.id, onSaved);

  function save(form: FormEvent<HTMLFormElement>) {
    form.preventDefault();
    const values = Object.fromEntries(new FormData(form.currentTarget)) as Record<string, string>;
    if (values.date_fin && values.date_fin < values.date_debut) return setError(t.edit.endBeforeStart);
    void send({
      nom: values.nom.trim(), lieu: values.lieu.trim(), date_debut: values.date_debut,
      date_fin: values.date_fin || null, adresse: values.adresse.trim() || null, description: values.description.trim() || null,
    }, t.edit.saved);
  }

  const input = (name: string, label: string, value: string, type = "text", required = false) => (
    <label className="flex flex-col gap-1 font-label text-label-md">
      {label}
      <input name={name} type={type} defaultValue={value} required={required} maxLength={type === "text" ? 255 : undefined} className={field} />
    </label>
  );

  return (
    <AdminModal title={t.edit.title} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={save} className="mt-gutter-sm flex flex-col gap-gutter-sm">
        {input("nom", t.edit.name, event.nom, "text", true)}
        {input("lieu", t.general.place, event.lieu, "text", true)}
        <div className="grid gap-gutter-sm sm:grid-cols-2">
          {input("date_debut", t.general.start, event.date_debut.slice(0, 16), "datetime-local", true)}
          {input("date_fin", t.general.end, event.date_fin?.slice(0, 16) ?? "", "datetime-local")}
        </div>
        {input("adresse", t.general.address, event.adresse ?? "")}
        <label className="flex flex-col gap-1 font-label text-label-md">
          {t.general.description}
          <textarea name="description" rows={3} defaultValue={event.description ?? ""} className={field} />
        </label>
        {alert}
        <div className="flex justify-end gap-gutter-xs">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.edit.cancel}</button>
          <button type="submit" disabled={busy} className={`${primaryButton} ${medium}`}>{busy ? t.edit.saving : t.edit.save}</button>
        </div>
      </form>
    </AdminModal>
  );
}

/** Annulation d'un événement, ou rétablissement s'il est déjà annulé. */
export function EventStatusDialog({ t, event, onClose, onSaved }: Props) {
  const { busy, send, alert } = useSave(t, event.id, onSaved);
  const cancelled = isCancelled(event);

  return (
    <AdminModal title={cancelled ? t.confirm.restoreTitle : t.confirm.cancelTitle} closeLabel={t.close} onClose={onClose}>
      <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
        <p className="font-body text-body-sm">{fill(cancelled ? t.confirm.restoreText : t.confirm.cancelText, { name: event.nom })}</p>
        {alert}
        <div className="flex justify-end gap-gutter-xs">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.confirm.back}</button>
          <button type="button" disabled={busy} onClick={() => void send({ statut: cancelled ? "BROUILLON" : "ANNULEE" }, cancelled ? t.confirm.restored : t.confirm.cancelled)} className={`${primaryButton} ${medium}`}>
            {cancelled ? t.actions.restore : t.actions.cancel}
          </button>
        </div>
      </div>
    </AdminModal>
  );
}
