"use client";

import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export const navItem = "flex items-center gap-gutter-sm rounded-base px-3.5 py-2.5 font-label text-label-md";
export const navActive = `${navItem} border border-bright-violet/40 bg-primary-purple/50 text-pure-white`;
export const navIdle = `${navItem} text-lavender hover:bg-surface-card-dark hover:text-pure-white`;
export const navDisabled = `${navItem} cursor-not-allowed text-left text-lavender opacity-60`;
export const gradientButton =
  "inline-flex cursor-pointer items-center justify-center gap-gutter-xs rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-md py-2.5 font-label text-label-md text-on-primary shadow-sm hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60";

export function initialsOf(name: string): string {
  return name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  badge: ReactNode;
  sidebar: ReactNode;
  footer: ReactNode;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

// Structure commune de l'espace organisateur : barre latérale (tiroir sur mobile) et en-tête.
export function ShellFrame({ lang, t, badge, sidebar, footer, eyebrow, title, subtitle, actions, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-surface-lavender text-on-surface-light lg:flex-row">
      {open && (
        <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-very-dark-purple/80 lg:hidden" />
      )}

      {/* Un clic sur un lien ou un bouton du menu referme le tiroir mobile. */}
      <aside
        onClick={(e) => { if ((e.target as HTMLElement).closest("a, button")) setOpen(false); }}
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 flex-col justify-between gap-gutter-lg overflow-y-auto border-r border-outline-dark bg-surface-dark p-gutter-lg text-pure-white lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? "flex" : "hidden"}`}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <Logo lang={lang} size="large" />
            <span className="hidden shrink-0 whitespace-nowrap lg:inline">{badge}</span>
            <button type="button" aria-label={t.closeMenu} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-dark text-lavender lg:hidden">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {sidebar}
        </div>
        <div className="flex flex-col gap-gutter-sm border-t border-outline-dark pt-gutter-md">{footer}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-light bg-pure-white px-gutter-md py-gutter-md sm:px-gutter-xl">
          <div className="flex items-center gap-gutter-sm">
            <button type="button" aria-label={t.openMenu} onClick={() => setOpen(true)} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline-light lg:hidden">
              <Menu size={20} aria-hidden="true" />
            </button>
            <div>
              {eyebrow && <span className="font-label text-label-sm text-vibrant-purple">{eyebrow}</span>}
              <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg">{title}</h1>
              {subtitle && <p className="font-body text-body-sm text-muted-light">{subtitle}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">{actions}</div>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-gutter-xl p-gutter-md sm:p-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
