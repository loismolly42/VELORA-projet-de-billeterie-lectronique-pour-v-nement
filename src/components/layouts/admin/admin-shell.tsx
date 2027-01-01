"use client";

import {
  Banknote, Bell, ChevronDown, CircleHelp, FileText, Gem, LayoutDashboard, Mail, Menu, Package, PartyPopper,
  ScanLine, Search, Settings, SwatchBook, Users, X, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { initialsOf } from "@/components/organizer/shell-frame";
import { LogoutButton } from "@/features/identity/components/logout-button";
import { useUnreadCount } from "@/features/notifications/admin/data";
import { withLocale, type Locale } from "@/i18n/config";
import { adminTexts, type AdminTexts } from "@/i18n/dictionaries/admin";

type Key = keyof AdminTexts["shell"];
// `path` absent : écran pas encore intégré, l'entrée reste visible mais inactive.
// `match` : entrée active sur les pages de détail seulement.
type Item = { label: Key; icon: LucideIcon; path?: string; match?: RegExp };

const DASHBOARD: Item = { label: "dashboard", icon: LayoutDashboard, path: "/admin/dashboard" };
const GROUPS: { title: Key; items: Item[] }[] = [
  { title: "users", items: [{ label: "overview", icon: Users, path: "/admin/utilisateurs" }] },
  { title: "events", items: [{ label: "overview", icon: PartyPopper, path: "/admin/evenements" }, { label: "eventSheet", icon: FileText, path: "/admin/evenements", match: /\/admin\/evenements\/\d+$/ }] },
  { title: "commerce", items: [{ label: "overview", icon: Banknote, path: "/admin/commandes" }, { label: "offers", icon: Package, path: "/admin/offres" }] },
  { title: "invitations", items: [{ label: "overview", icon: Mail, path: "/admin/invitations" }, { label: "models", icon: SwatchBook, path: "/admin/modeles" }, { label: "access", icon: ScanLine, path: "/admin/access-control" }] },
];
const NOTIFICATIONS: Item = { label: "notifications", icon: Bell, path: "/admin/notifications" };
const SETTINGS: Item = { label: "settings", icon: Settings, path: "/admin/parametres" };
const BOTTOM: Item[] = [NOTIFICATIONS, SETTINGS];

const noSubscribe = () => () => {};
const headerIcon = "relative flex h-9 w-9 items-center justify-center rounded-base border border-outline-light text-muted-light";
const disabledIcon = `${headerIcon} cursor-not-allowed opacity-60`;

export function AdminShell({ lang, userName, children }: { lang: Locale; userName: string; children: ReactNode }) {
  const t = adminTexts(lang).shell;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Date du jour, calculée dans le navigateur seulement.
  const today = useSyncExternalStore(
    noSubscribe,
    () => new Date().toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" }),
    () => "",
  );

  const isActive = (item: Item) => (item.match ? item.match.test(pathname) : Boolean(item.path && pathname.endsWith(item.path)));
  const current = [DASHBOARD, ...GROUPS.flatMap((g) => g.items), NOTIFICATIONS, SETTINGS].find(isActive);
  const unread = useUnreadCount(pathname);
  const group = GROUPS.find((g) => g.items.some(isActive));
  const initials = initialsOf(userName) || "SA";

  function entry(item: Item, caps = false) {
    const Icon = item.icon;
    const active = isActive(item);
    const look = `flex items-center gap-gutter-sm rounded-base px-gutter-sm ${active ? "bg-secondary py-gutter-sm font-medium text-on-secondary" : "py-1.5 text-pure-white"} ${caps ? "font-label text-label-md uppercase tracking-wider" : "font-body text-body-sm"}`;
    const content = (
      <>
        <Icon size={18} aria-hidden="true" className={active ? "" : "text-lavender"} />
        <span>{t[item.label]}</span>
      </>
    );
    return item.path ? (
      <Link key={`${item.label}${item.path}`} href={withLocale(lang, item.path)} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={`${look} ${active ? "" : "hover:bg-surface-dark-elevated"}`}>
        {content}
      </Link>
    ) : (
      <span key={`${item.label}${item.icon.displayName}`} aria-disabled="true" title={t.soon} className={`${look} cursor-not-allowed opacity-65`}>
        {content}
      </span>
    );
  }

  return (
    <div className="flex min-h-screen flex-1 bg-[#F7F5FC] text-on-surface-light">
      {open && <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-very-dark-purple/60 lg:hidden" />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 shrink-0 flex-col justify-between overflow-y-auto border-r border-outline-dark bg-very-dark-purple text-pure-white lg:sticky lg:top-0 lg:flex lg:h-screen ${open ? "flex" : "hidden"}`}>
        <div>
          <div className="flex items-center justify-between border-b border-outline-dark p-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-base bg-secondary"><Gem size={18} aria-hidden="true" /></span>
              <span className="font-display text-title-lg tracking-wider">{t.brand}</span>
            </div>
            <button type="button" aria-label={t.closeMenu} onClick={() => setOpen(false)} className="cursor-pointer p-1 text-lavender hover:text-pure-white lg:hidden">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={t.navLabel} className="flex flex-col gap-gutter-md p-gutter-md">
            {entry(DASHBOARD, true)}
            {GROUPS.map((g) => (
              <div key={g.title} className="flex flex-col gap-1">
                <p className="mb-gutter-xs px-gutter-sm font-label text-label-sm uppercase tracking-wider text-lavender">{t[g.title]}</p>
                {g.items.map((item) => entry(item))}
              </div>
            ))}
            <div className="flex flex-col gap-1 border-t border-outline-dark pt-gutter-xs">{BOTTOM.map((item) => entry(item, true))}</div>
          </nav>
        </div>
        <div className="flex items-center gap-gutter-sm border-t border-outline-dark bg-surface-dark-elevated/60 p-gutter-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-label text-label-md">{initials}</span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-body text-body-sm font-semibold">{userName || t.administrator}</span>
            <span className="truncate font-label text-label-sm text-lavender">{t.role}</span>
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-light bg-pure-white px-gutter-md py-gutter-md sm:px-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <button type="button" aria-label={t.openMenu} onClick={() => setOpen(true)} className="cursor-pointer rounded-base border border-outline-light p-gutter-xs lg:hidden">
              <Menu size={20} aria-hidden="true" />
            </button>
            <nav aria-label={t.breadcrumb} className="flex items-center gap-gutter-xs font-body text-body-sm">
              {group && <><span className="hidden text-muted-light sm:inline">{t[group.title]}</span><span className="hidden text-muted-light sm:inline">/</span></>}
              {current && <span className="font-semibold text-primary">{t[current.label]}</span>}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div className="relative hidden w-72 xl:block" title={t.soon}>
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-light" />
              <input type="search" disabled placeholder={t.search} aria-label={t.search} className="w-full cursor-not-allowed rounded-base border border-outline-light bg-surface-lavender/40 py-gutter-xs pr-3 pl-9 text-body-sm placeholder:text-muted-light" />
            </div>
            {today && <span className="hidden rounded-base bg-surface-lavender px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-lavender md:inline">{today}</span>}
            <button type="button" disabled title={t.soon} aria-label={t.help} className={disabledIcon}><CircleHelp size={18} aria-hidden="true" /></button>
            <Link href={withLocale(lang, "/admin/notifications")} aria-label={unread ? `${t.notifications} (${unread})` : t.notifications} title={t.notifications} className={`${headerIcon} hover:text-primary`}>
              <Bell size={18} aria-hidden="true" />
              {unread > 0 && <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 font-label text-[10px] leading-none text-pure-white">{unread > 99 ? "99+" : unread}</span>}
            </Link>
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-gutter-xs rounded-full border border-outline-light py-1 pr-gutter-sm pl-1 hover:bg-surface-lavender/50">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-sm text-pure-white">{initials}</span>
                <span className="hidden font-body text-body-sm font-medium sm:inline">{t.account}</span>
                <ChevronDown size={16} aria-hidden="true" className="text-muted-light group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 mt-gutter-xs flex w-56 flex-col gap-gutter-sm rounded-base border border-outline-dark bg-very-dark-purple p-gutter-md text-pure-white shadow-xl">
                <span className="truncate font-body text-body-sm">{userName || t.administrator}</span>
                <LogoutButton lang={lang} label={t.logout} pendingLabel={t.loggingOut} />
              </div>
            </details>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-screen-2xl flex-1 flex-col gap-gutter-lg p-gutter-md sm:p-gutter-lg xl:p-gutter-xl">{children}</main>
      </div>
    </div>
  );
}
