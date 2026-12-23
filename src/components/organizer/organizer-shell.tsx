"use client";

import { ArrowRight, Building2, Gem, LayoutDashboard, Menu, Plus, UserCog, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { LogoutButton } from "@/features/identity/components/logout-button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  logout: { label: string; pending: string };
  userName: string;
  events: { id: number; nom: string }[];
  onCreate: () => void;
  children: ReactNode;
};

// Barre latérale globale de l'espace organisateur (maquette « Vue d'ensemble »).
export function OrganizerShell({ lang, t, logout, userName, events, onCreate, children }: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const initials = userName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  // En attendant le tableau de bord d'un événement, l'accès rapide mène à sa carte.
  function goToEvent() {
    const id = selected || events[0]?.id;
    setOpen(false);
    if (id) document.getElementById(`event-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  const navItem = "flex items-center gap-gutter-sm rounded-base px-3.5 py-2.5 font-label text-label-md";

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-surface-lavender text-on-surface-light lg:flex-row">
      {open && (
        <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-very-dark-purple/80 lg:hidden" />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 flex-col justify-between gap-gutter-lg overflow-y-auto border-r border-outline-dark bg-surface-dark p-gutter-lg text-pure-white lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? "flex" : "hidden"}`}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm">
            <Logo lang={lang} size="large" />
            <span className="hidden rounded-full border border-outline-dark bg-surface-card-dark px-2.5 py-1 font-label text-label-sm text-lavender lg:inline">
              {t.global}
            </span>
            <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-dark text-lavender lg:hidden">
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="quick-event" className="font-label text-label-sm text-lavender">{t.quickAccess}</label>
            <div className="flex items-center gap-gutter-xs">
              <select
                id="quick-event"
                value={selected}
                onChange={(e) => setSelected(e.target.value)}
                disabled={events.length === 0}
                className="w-full min-w-0 rounded-base border border-outline-dark bg-surface-card-dark px-3 py-2 font-body text-body-sm text-pure-white focus:border-bright-violet focus:ring-2 focus:ring-bright-violet/25 focus:outline-none disabled:opacity-60"
              >
                {events.length === 0 && <option value="">{t.noEventShort}</option>}
                {events.map((event) => (
                  <option key={event.id} value={event.id}>{event.nom}</option>
                ))}
              </select>
              <button type="button" onClick={goToEvent} disabled={events.length === 0} aria-label={t.openSelected} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-base border border-outline-dark bg-surface-dark-elevated text-lavender hover:text-pure-white disabled:opacity-60">
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <button type="button" onClick={() => { setOpen(false); onCreate(); }} className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-md py-3 font-label text-label-lg text-on-primary shadow-md hover:opacity-95">
            <Plus size={18} aria-hidden="true" />
            {t.createEvent}
          </button>

          <nav aria-label={t.navLabel} className="flex flex-col gap-gutter-xs">
            <span aria-current="page" className={`${navItem} border border-bright-violet/40 bg-primary-purple/50 text-pure-white`}>
              <LayoutDashboard size={18} className="text-lavender" aria-hidden="true" />
              {t.overview}
            </span>
            <button type="button" disabled title={t.soon} className={`${navItem} cursor-not-allowed text-left text-lavender opacity-60`}>
              <UserCog size={18} aria-hidden="true" />
              {t.account}
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-sm border-t border-outline-dark pt-gutter-md">
          <button type="button" disabled title={t.soon} className="inline-flex cursor-not-allowed items-center gap-gutter-xs font-label text-label-sm text-lavender opacity-60">
            <Building2 size={18} aria-hidden="true" />
            {t.organisations}
          </button>
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-md">
              {initials || <Gem size={16} aria-hidden="true" />}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-label text-label-md">{userName}</span>
              <span className="truncate font-label text-label-sm text-lavender">
                {t.role} • {events.length} {events.length > 1 ? t.eventsMany : t.eventsOne}
              </span>
            </span>
          </div>
          <LogoutButton lang={lang} label={logout.label} pendingLabel={logout.pending} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-light bg-pure-white px-gutter-md py-gutter-md sm:px-gutter-xl">
          <div className="flex items-center gap-gutter-sm">
            <button type="button" aria-label={t.openMenu} onClick={() => setOpen(true)} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline-light lg:hidden">
              <Menu size={20} aria-hidden="true" />
            </button>
            <div>
              <h1 className="font-display text-headline-lg-mobile lg:text-headline-lg">{t.title}</h1>
              <p className="font-body text-body-sm text-muted-light">{t.subtitle}</p>
            </div>
          </div>
          <button type="button" onClick={onCreate} className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-md py-2.5 font-label text-label-md text-on-primary shadow-sm hover:opacity-95">
            <Plus size={18} aria-hidden="true" />
            {t.newEvent}
          </button>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-gutter-xl p-gutter-md sm:p-gutter-xl">
          {children}
        </main>
      </div>
    </div>
  );
}
