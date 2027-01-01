"use client";

import { useState, type FormEvent } from "react";
import { AdminModal, field, ghostButton, medium, primaryButton } from "@/features/invitation-templates/admin/ui";
import { parseApiError } from "@/lib/api/errors";
import { changePassword, closeOtherSessions, getPreferences, getSessions, savePreferences, type Category } from "./data";
import { Card, Status, useLoad, type Notify, type SettingsTexts } from "./shared";

type Props = { t: SettingsTexts; notify: Notify };
const EMPTY = { mot_de_passe_actuel: "", password: "", password_confirmation: "" };

export function SecurityTab({ t, notify }: Props) {
  const s = t.security;
  const sessions = useLoad(getSessions);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await changePassword(values);
      setValues(EMPTY);
      notify(s.changed);
    } catch (error) {
      const info = parseApiError(error);
      setErrors(info.fieldErrors);
      notify(info.status === 422 ? t.invalid : info.status === 429 ? s.tooMany : t.saveError, true);
    } finally {
      setBusy(false);
    }
  }

  async function disconnect() {
    setBusy(true);
    try {
      await closeOtherSessions();
      await sessions.reload();
      notify(s.disconnected);
    } catch {
      notify(t.saveError, true);
    } finally {
      setBusy(false);
      setConfirm(false);
    }
  }

  const password = (name: keyof typeof EMPTY, label: string, autoComplete: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="font-label text-label-md">{label}</label>
      <input id={name} type="password" required autoComplete={autoComplete} value={values[name]} aria-invalid={Boolean(errors[name])}
        onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))} className={field} />
      {errors[name] && <p className="font-body text-body-sm text-error">{errors[name][0]}</p>}
    </div>
  );
  const others = sessions.data?.autres_sessions ?? 0;

  return (
    <>
      <Card title={s.password} hint={s.passwordHint}>
        <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-gutter-md">
          {password("mot_de_passe_actuel", s.current, "current-password")}
          {password("password", s.next, "new-password")}
          {password("password_confirmation", s.confirmation, "new-password")}
          <div>
            <button type="submit" disabled={busy || !values.mot_de_passe_actuel || !values.password || !values.password_confirmation} className={`${primaryButton} ${medium}`}>{s.submit}</button>
          </div>
        </form>
      </Card>
      <Card title={s.sessions} hint={s.sessionsHint}>
        <Status failed={sessions.failed} ready={Boolean(sessions.data)} onRetry={sessions.reload} t={t} />
        {sessions.data && (
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-md">{others ? s.others.replace("{n}", String(others)) : s.none}</p>
            <button type="button" disabled={busy} onClick={() => setConfirm(true)} className={`${ghostButton} ${medium} text-error`}>{s.disconnect}</button>
          </div>
        )}
      </Card>
      {confirm && (
        <AdminModal title={s.disconnect} closeLabel={t.close} onClose={() => setConfirm(false)}>
          <p className="py-gutter-md font-body text-body-md">{s.disconnectText}</p>
          <div className="flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setConfirm(false)} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
            <button type="button" disabled={busy} onClick={() => void disconnect()} className={`${primaryButton} ${medium}`}>{s.confirm}</button>
          </div>
        </AdminModal>
      )}
    </>
  );
}

function Toggle({ label, hint, checked, disabled, onChange }: { label: string; hint: string; checked: boolean; disabled?: boolean; onChange?: () => void }) {
  return (
    <li className="flex items-center justify-between gap-gutter-md border-b border-outline-light py-gutter-sm last:border-0">
      <span className="min-w-0">
        <span className="block font-body text-body-md font-semibold">{label}</span>
        <span className="block font-body text-body-sm text-muted-light">{hint}</span>
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange}
        className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${checked ? "bg-secondary" : "bg-outline-light"}`}>
        <span aria-hidden="true" className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-pure-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
    </li>
  );
}

export function NotificationsTab({ t, notify }: Props) {
  const n = t.notifications;
  const { data, setData, failed, reload } = useLoad(getPreferences);
  const [busy, setBusy] = useState(false);

  async function toggle(category: Category) {
    if (!data) return;
    setBusy(true);
    const off = data.categories.filter((c) => (c.code === category.code ? c.active : !c.active)).map((c) => c.code);
    try {
      setData(await savePreferences(off));
      notify(t.saved);
    } catch {
      notify(t.saveError, true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={n.title} hint={n.hint}>
      <Status failed={failed} ready={Boolean(data)} onRetry={reload} t={t} />
      {data && (
        <ul>
          <Toggle label={n.critical} hint={n.criticalHint} checked disabled />
          {data.categories.map((category) => (
            <Toggle key={category.code} label={n.categories[category.code].label} hint={n.categories[category.code].hint}
              checked={category.active} disabled={busy} onChange={() => void toggle(category)} />
          ))}
        </ul>
      )}
    </Card>
  );
}
