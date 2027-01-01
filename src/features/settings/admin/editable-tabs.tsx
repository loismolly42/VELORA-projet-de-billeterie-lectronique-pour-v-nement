"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { field, medium, primaryButton } from "@/features/invitation-templates/admin/ui";
import { withLocale, type Locale } from "@/i18n/config";
import { parseApiError } from "@/lib/api/errors";
import type { PublicSettings } from "../types";
import { getSettings, saveSettings, type EditableSettings } from "./data";
import { Card, Status, useLoad, type Notify, type SettingsTexts } from "./shared";

type Name = keyof EditableSettings;
type Spec = { name: Name; label: string; type?: string; rows?: number; max: number };
type Props = { lang: Locale; t: SettingsTexts; notify: Notify };

function SettingsForm({ initial, fields, t, notify, onSaved }: {
  initial: PublicSettings; fields: Spec[]; t: SettingsTexts; notify: Notify; onSaved: (value: PublicSettings) => void;
}) {
  const read = (source: PublicSettings) => Object.fromEntries(fields.map((f) => [f.name, source[f.name] ?? ""])) as Record<Name, string>;
  const [values, setValues] = useState(() => read(initial));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);
  const changed = fields.some((f) => values[f.name].trim() !== (initial[f.name] ?? ""));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const saved = await saveSettings(values);
      onSaved(saved);
      setValues(read(saved));
      notify(t.saved);
    } catch (error) {
      const info = parseApiError(error);
      setErrors(info.fieldErrors);
      notify(info.status === 422 ? t.invalid : t.saveError, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-gutter-md">
      {fields.map((f) => {
        const error = errors[f.name]?.[0];
        const props = {
          id: f.name, name: f.name, value: values[f.name], maxLength: f.max, className: field,
          "aria-invalid": Boolean(error), "aria-describedby": error ? `${f.name}-error` : undefined,
          onChange: (event: { target: { value: string } }) => setValues((current) => ({ ...current, [f.name]: event.target.value })),
        };
        return (
          <div key={f.name} className="flex flex-col gap-1">
            <label htmlFor={f.name} className="font-label text-label-md">{f.label}</label>
            {f.rows ? <textarea {...props} rows={f.rows} /> : <input {...props} type={f.type ?? "text"} />}
            {error && <p id={`${f.name}-error`} className="font-body text-body-sm text-error">{error}</p>}
          </div>
        );
      })}
      <div className="flex justify-end">
        <button type="submit" disabled={saving || !changed} className={`${primaryButton} ${medium}`}>{saving ? t.saving : t.save}</button>
      </div>
    </form>
  );
}

const PublicLink = ({ lang, path, label }: { lang: Locale; path: string; label: string }) => (
  <Link href={withLocale(lang, path)} target="_blank" rel="noopener" className="font-label text-label-md text-primary underline">{label}</Link>
);

export function GeneralTab({ lang, t, notify }: Props) {
  const { data, setData, failed, reload } = useLoad(getSettings);
  return (
    <Card title={t.general.title} hint={t.general.hint}>
      <Status failed={failed} ready={Boolean(data)} onRetry={reload} t={t} />
      {data && (
        <>
          <SettingsForm
            initial={data} t={t} notify={notify} onSaved={setData}
            fields={[
              { name: "contact_email", label: t.general.email, type: "email", max: 255 },
              { name: "contact_telephone", label: t.general.phone, type: "tel", max: 30 },
              { name: "adresse", label: t.general.address, rows: 2, max: 500 },
              { name: "description", label: t.general.description, rows: 5, max: 2000 },
            ]}
          />
          <p className="flex flex-wrap gap-gutter-md">
            <PublicLink lang={lang} path="/contact" label={t.general.seeContact} />
            <PublicLink lang={lang} path="/a-propos" label={t.general.seeAbout} />
          </p>
        </>
      )}
    </Card>
  );
}

export function SalesTab({ lang, t, notify }: Props) {
  const { data, setData, failed, reload } = useLoad(getSettings);
  const updated = data?.conditions_mises_a_jour_le;
  return (
    <Card title={t.sales.title} hint={t.sales.hint}>
      <Status failed={failed} ready={Boolean(data)} onRetry={reload} t={t} />
      {data && (
        <>
          <p className="font-body text-body-sm text-muted-light">
            {updated ? `${t.sales.updated} ${new Date(updated).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "long", timeStyle: "short" })}` : t.sales.never}
          </p>
          <SettingsForm initial={data} t={t} notify={notify} onSaved={setData} fields={[{ name: "conditions_vente", label: t.sales.field, rows: 14, max: 20000 }]} />
          <p><PublicLink lang={lang} path="/conditions-de-vente" label={t.sales.see} /></p>
        </>
      )}
    </Card>
  );
}
