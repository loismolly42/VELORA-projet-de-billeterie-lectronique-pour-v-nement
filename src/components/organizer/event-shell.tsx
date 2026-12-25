"use client";

import { IdCard, LayoutDashboard, Mail, Package, Plus, QrCode, ScanQrCode, Settings } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { gradientButton, initialsOf, navActive, navDisabled, navIdle, ShellFrame } from "./shell-frame";

export type EventSection = "overview" | "invitations" | "tickets" | "agents" | "access";

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  userName: string;
  eventId: string;
  eventName?: string;
  active: EventSection;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
};

export function eventPath(lang: Locale, eventId: string | number, section: EventSection = "overview"): string {
  const suffix = { overview: "", invitations: "/invitations", tickets: "/billets", agents: "/agents", access: "/acces" }[section];
  return withLocale(lang, `/espace/evenements/${eventId}${suffix}`);
}

// Barre latérale et en-tête communs à tous les écrans d'un événement.
export function EventShell({ lang, t, userName, eventId, eventName, active, title, subtitle, actions, children }: Props) {
  const d = t.dashboard;
  const items = [
    ["overview", t.overview, LayoutDashboard],
    ["invitations", d.nav.invitations, Mail],
    ["tickets", d.nav.tickets, QrCode],
    ["agents", d.nav.agents, IdCard],
    ["access", d.nav.access, ScanQrCode],
  ] as const;
  const later = [
    [d.nav.orders, Package],
    [d.nav.settings, Settings],
  ] as const;

  const sidebar = (
    <>
      <div className="flex flex-col gap-1 rounded-base border border-outline-dark bg-surface-card-dark p-3">
        <span className="font-label text-label-sm text-lavender">{d.activeEvent}</span>
        <span className="truncate font-title text-title-md">{eventName ?? "…"}</span>
      </div>
      <nav aria-label={d.nav.label} className="flex flex-col gap-gutter-xs">
        {items.map(([key, label, Icon]) => (
          <Link key={key} href={eventPath(lang, eventId, key)} aria-current={key === active ? "page" : undefined} className={key === active ? navActive : navIdle}>
            <Icon size={18} aria-hidden="true" /> {label}
          </Link>
        ))}
        {later.map(([label, Icon]) => (
          <button key={label} type="button" disabled title={t.soon} className={navDisabled}>
            <Icon size={18} aria-hidden="true" /> {label}
          </button>
        ))}
      </nav>
      <Link href={withLocale(lang, "/espace/dashboard")} className={gradientButton}>
        <Plus size={18} aria-hidden="true" /> {d.createAnother}
      </Link>
    </>
  );

  const footer = (
    <div className="flex items-center gap-gutter-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-md">{initialsOf(userName)}</span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-label text-label-md">{userName}</span>
        <span className="font-label text-label-sm text-lavender">{t.role}</span>
      </span>
    </div>
  );

  const badge = (
    <Link href={withLocale(lang, "/espace/dashboard")} className="rounded-full border border-outline-dark bg-surface-card-dark px-2.5 py-1 font-label text-label-sm text-lavender hover:text-pure-white">
      {d.globalView}
    </Link>
  );

  return (
    <ShellFrame lang={lang} t={t} badge={badge} sidebar={sidebar} footer={footer} eyebrow={eventName ?? d.eyebrow} title={title} subtitle={subtitle} actions={actions}>
      {children}
    </ShellFrame>
  );
}
