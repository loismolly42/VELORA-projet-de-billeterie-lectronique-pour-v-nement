"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { EventDataState } from "../use-event-data";

export const card = "rounded-lg border border-outline-light bg-pure-white p-gutter-lg shadow-sm flex flex-col gap-gutter-md";
export const panel = "rounded-lg border border-outline-light bg-pure-white shadow-sm flex flex-col overflow-hidden";
export const input =
  "w-full min-w-0 rounded-base border border-outline-light bg-pure-white px-4 py-2.5 font-body text-body-sm text-on-surface-light focus:border-vibrant-purple focus:ring-2 focus:ring-bright-violet/25 focus:outline-none disabled:opacity-60";
export const outlineButton =
  "inline-flex cursor-pointer items-center justify-center gap-gutter-xs rounded-full border border-primary-purple px-gutter-md py-2.5 font-label text-label-md text-primary-purple hover:bg-surface-lavender disabled:cursor-not-allowed disabled:opacity-60";
export const smallButton =
  "cursor-pointer rounded-full border border-outline-light px-3 py-1.5 font-label text-label-sm hover:border-primary-purple disabled:cursor-not-allowed disabled:opacity-60";

const TONES = {
  soft: "bg-surface-lavender text-primary-purple",
  solid: "bg-primary-purple text-pure-white",
  dark: "bg-very-dark-purple text-pure-white",
  outline: "border border-outline-light bg-pure-white text-muted-light",
  error: "border border-error/30 bg-error/10 text-error",
} as const;

export function Badge({ tone = "soft", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-label text-label-sm whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
}

export function Kpi({ label, icon, value, aside, note, dark }: { label: string; icon: ReactNode; value: ReactNode; aside?: string; note: string; dark?: boolean }) {
  return (
    <article className={dark ? "flex flex-col gap-gutter-sm rounded-lg border border-outline-dark bg-linear-to-br from-very-dark-purple to-deep-aubergine p-gutter-lg text-pure-white shadow-sm" : `${card} gap-gutter-sm!`}>
      <div className={`flex items-center justify-between gap-gutter-sm ${dark ? "text-lavender" : "text-muted-light"}`}>
        <span className="font-label text-label-md">{label}</span>
        <span className={dark ? "" : "text-primary-purple"}>{icon}</span>
      </div>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span className="font-display text-display-lg-mobile tabular-nums lg:text-display-lg">{value}</span>
        {aside && <span className={`font-label text-label-md tabular-nums ${dark ? "text-lavender" : "text-vibrant-purple"}`}>{aside}</span>}
      </div>
      <span className={`font-body text-body-sm ${dark ? "text-lavender" : "text-muted-light"}`}>{note}</span>
    </article>
  );
}

export function KpiRow({ label, children }: { label: string; children: ReactNode }) {
  return <section aria-label={label} className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 xl:grid-cols-4">{children}</section>;
}

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div>
      <h2 className="font-headline text-headline-md">{title}</h2>
      {hint && <p className="font-body text-body-sm text-muted-light">{hint}</p>}
    </div>
  );
}

/** Erreur ou chargement, affichés tant que les données de l'événement manquent. */
export function LoadState({ state, t }: { state: EventDataState; t: Dictionary["organizer"] }) {
  const d = t.dashboard;
  if (state.error) {
    return (
      <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
        <span className="font-body text-body-sm">{state.error === "missing" ? d.missing : d.loadError}</span>
        {state.error === "load" && (
          <button type="button" onClick={() => void state.reload()} className="cursor-pointer rounded-full border border-error/40 px-4 py-2 font-label text-label-md">{t.retry}</button>
        )}
      </div>
    );
  }
  return state.data ? null : <p role="status" className="font-body text-body-md text-muted-light">{d.loading}</p>;
}

export function Notice({ message, error, onClose, closeLabel }: { message: string; error?: boolean; onClose: () => void; closeLabel: string }) {
  return (
    <div role={error ? "alert" : "status"} className={`flex items-center justify-between gap-gutter-sm rounded-base px-gutter-md py-3 font-body text-body-sm ${error ? "border border-error/40 bg-error/10 text-error" : "bg-very-dark-purple text-pure-white"}`}>
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label={closeLabel} className="shrink-0 cursor-pointer"><X size={18} aria-hidden="true" /></button>
    </div>
  );
}

export function Modal({ title, closeLabel, onClose, children }: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      // Les fenêtres imbriquées remontent leur fermeture : seule la sienne compte.
      onClose={(e) => e.target === ref.current && onClose()}
      aria-labelledby={titleId}
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-lg border border-outline-light bg-pure-white p-gutter-lg text-on-surface-light shadow-2xl backdrop:bg-very-dark-purple/80"
    >
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md border-b border-outline-light pb-gutter-md">
          <h2 id={titleId} className="font-headline text-headline-md break-words">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline-light text-muted-light">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md">{label}</span>
      {children}
    </label>
  );
}

/** « {n} restants » → valeur. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}
