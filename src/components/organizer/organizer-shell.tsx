"use client";

import { ArrowRight, Building2, LayoutDashboard, Plus, UserCog } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { LogoutButton } from "@/features/identity/components/logout-button";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { initialsOf, navActive, navIdle, ShellFrame } from "./shell-frame";

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  logout: { label: string; pending: string };
  userName: string;
  events: { id: number; nom: string }[];
  active: "overview" | "account";
  onCreate: () => void;
  title: string;
  subtitle: string;
  actions?: ReactNode;
  children: ReactNode;
};

// Barre latérale globale (maquettes « Vue d'ensemble » et « Paramètres du compte »).
export function OrganizerShell({ lang, t, logout, userName, events, active, onCreate, title, subtitle, actions, children }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState("");

  function goToEvent() {
    const id = selected || events[0]?.id;
    if (id) router.push(withLocale(lang, `/espace/evenements/${id}`));
  }

  const sidebar = (
    <>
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
            {events.map((event) => <option key={event.id} value={event.id}>{event.nom}</option>)}
          </select>
          <button type="button" onClick={goToEvent} disabled={events.length === 0} aria-label={t.openSelected} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-base border border-outline-dark bg-surface-dark-elevated text-lavender hover:text-pure-white disabled:opacity-60">
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      <button type="button" onClick={onCreate} className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-md py-3 font-label text-label-lg text-on-primary shadow-md hover:opacity-95">
        <Plus size={18} aria-hidden="true" />
        {t.createEvent}
      </button>

      <nav aria-label={t.navLabel} className="flex flex-col gap-gutter-xs">
        <Link href={withLocale(lang, "/espace/dashboard")} aria-current={active === "overview" ? "page" : undefined} className={active === "overview" ? navActive : navIdle}>
          <LayoutDashboard size={18} aria-hidden="true" />
          {t.overview}
        </Link>
        <Link href={withLocale(lang, "/espace/compte")} aria-current={active === "account" ? "page" : undefined} className={active === "account" ? navActive : navIdle}>
          <UserCog size={18} aria-hidden="true" />
          {t.account}
        </Link>
      </nav>
    </>
  );

  const footer = (
    <>
      <button type="button" disabled title={t.soon} className="inline-flex cursor-not-allowed items-center gap-gutter-xs font-label text-label-sm text-lavender opacity-60">
        <Building2 size={18} aria-hidden="true" />
        {t.organisations}
      </button>
      <div className="flex items-center gap-gutter-sm pt-gutter-xs">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-md">
          {initialsOf(userName)}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-label text-label-md">{userName}</span>
          <span className="truncate font-label text-label-sm text-lavender">
            {t.role} • {events.length} {events.length > 1 ? t.eventsMany : t.eventsOne}
          </span>
        </span>
      </div>
      <LogoutButton lang={lang} label={logout.label} pendingLabel={logout.pending} />
    </>
  );

  const badge = (
    <span className="rounded-full border border-outline-dark bg-surface-card-dark px-2.5 py-1 font-label text-label-sm text-lavender">{t.global}</span>
  );

  return (
    <ShellFrame lang={lang} t={t} badge={badge} sidebar={sidebar} footer={footer} title={title} subtitle={subtitle} actions={actions}>
      {children}
    </ShellFrame>
  );
}
