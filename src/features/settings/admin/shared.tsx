"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ghostButton, medium, surface } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";

export type SettingsTexts = AdminTexts["settings"];
export type Notify = (text: string, error?: boolean) => void;

/** Chargement d'un onglet, avec nouvelle tentative en cas d'échec. */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(
    () => load().then((value) => { setData(value); setFailed(false); }, () => setFailed(true)),
    [load],
  );
  useEffect(() => { void reload(); }, [reload]);
  return { data, setData, failed, reload };
}

export function Status({ failed, ready, onRetry, t }: { failed: boolean; ready: boolean; onRetry: () => void; t: SettingsTexts }) {
  if (failed) {
    return (
      <p role="alert" className="flex flex-wrap items-center gap-gutter-sm font-body text-body-sm text-error">
        {t.loadError}
        <button type="button" onClick={onRetry} className={`${ghostButton} ${medium} text-on-surface-light`}>{t.retry}</button>
      </p>
    );
  }
  return ready ? null : <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>;
}

export function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className={`${surface} flex min-w-0 flex-col gap-gutter-md p-gutter-md sm:p-gutter-lg`}>
      <header className="border-b border-outline-light pb-gutter-sm">
        <h2 className="font-display text-title-lg">{title}</h2>
        {hint && <p className="font-body text-body-sm text-muted-light">{hint}</p>}
      </header>
      {children}
    </section>
  );
}

export function Lines({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="font-body text-body-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-wrap justify-between gap-gutter-xs border-b border-outline-light py-gutter-sm last:border-0">
          <dt className="text-muted-light">{label}</dt>
          <dd className="font-semibold sm:text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
