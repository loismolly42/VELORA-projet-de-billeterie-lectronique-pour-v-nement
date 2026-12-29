"use client";

import { X, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export const surface = "rounded-md border border-outline-light bg-pure-white shadow-[0_2px_10px_rgba(22,11,37,0.04)]";
export const field = "w-full min-w-0 rounded-sm border border-outline-light bg-pure-white px-3 py-1.5 font-body text-body-sm focus:border-primary focus:ring-2 focus:ring-bright-violet/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";
const button = "inline-flex cursor-pointer items-center justify-center gap-1 rounded-sm font-label disabled:cursor-not-allowed disabled:opacity-55";
export const primaryButton = `${button} bg-primary text-pure-white hover:bg-secondary`;
export const ghostButton = `${button} border border-outline-light bg-pure-white hover:bg-surface-lavender/50`;
export const small = "px-2.5 py-1.5 text-label-sm";
export const medium = "px-gutter-md py-2 text-label-md";

/** Fenêtre modale des maquettes admin (élément <dialog> natif). */
export function AdminModal({ title, subtitle, closeLabel, onClose, actions, wide, children }: {
  title: string; subtitle?: string; closeLabel: string; onClose: () => void; actions?: ReactNode; wide?: boolean; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      // Les fenêtres imbriquées remontent leur fermeture : seule la sienne compte.
      onClose={(e) => e.target === ref.current && onClose()}
      aria-labelledby={titleId}
      className={`m-auto max-h-[92vh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-md border border-outline-light bg-pure-white p-gutter-md text-on-surface-light shadow-2xl backdrop:bg-very-dark-purple/70 sm:p-gutter-lg ${wide ? "max-w-3xl" : "max-w-2xl"}`}
    >
      <header className="flex flex-wrap items-start justify-between gap-gutter-sm border-b border-outline-light pb-gutter-sm">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="font-display text-title-lg break-words">{title}</h2>
          {subtitle && <p className="font-body text-body-sm text-muted-light">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-gutter-xs">
          {actions}
          <button type="button" onClick={onClose} aria-label={closeLabel} className="cursor-pointer p-1 text-muted-light hover:text-primary">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>
      {children}
    </dialog>
  );
}

/** Indicateur chiffré des écrans de supervision. */
export function KpiCard({ label, value, note, icon: Icon, tone, noteTone }: {
  label: string; value: string; note: string; icon: LucideIcon; tone?: string; noteTone?: string;
}) {
  return (
    <li className={`${surface} p-gutter-md`}>
      <div className="flex items-start justify-between gap-gutter-sm">
        <span className="font-body text-body-sm">{label}</span>
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-base ${tone ?? "bg-surface-lavender text-primary"}`}><Icon size={16} aria-hidden="true" /></span>
      </div>
      <p className="font-display text-headline-md tabular-nums">{value}</p>
      <p className={`min-h-5 font-body text-body-sm ${noteTone ?? "text-muted-light"}`}>{note}</p>
    </li>
  );
}
