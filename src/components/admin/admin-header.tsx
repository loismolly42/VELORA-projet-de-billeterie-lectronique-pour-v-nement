"use client";

import { Bell, ChevronDown, CircleHelp, Mail, Menu, Search, Settings, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { findActiveNav } from "@/config/admin-nav";
import { contactInfo } from "@/config";
import { logout } from "@/features/identity/api";
import { stripLocale, withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type AdminHeaderProps = {
  lang: Locale;
  t: Dictionary["admin"];
  language: Dictionary["language"];
  user: { name: string; initials: string };
  onOpenSidebar: () => void;
};

export function AdminHeader({ lang, t, language, user, onOpenSidebar }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState<"help" | "user" | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fil d'Ariane : « Dashboard / <page> ». Pour une page d'un groupe, on affiche le nom du groupe.
  const active = findActiveNav(stripLocale(pathname).path);
  let crumb = t.header.overview;
  if (active?.group) crumb = t.sidebar.groups[active.group];
  else if (active?.item.id === "notifications") crumb = t.sidebar.notifications;
  else if (active?.item.id === "settings") crumb = t.sidebar.settings;

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setMenu(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenu(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      router.replace(withLocale(lang, "/connexion"));
    }
  }

  const iconButton =
    "cursor-pointer rounded-base border border-outline-light p-gutter-xs text-muted-light hover:text-primary";

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-light bg-surface-light px-gutter-lg py-gutter-md">
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          aria-label={t.sidebar.open}
          aria-controls="admin-sidebar"
          onClick={onOpenSidebar}
          className="cursor-pointer rounded-base border border-outline-light p-gutter-xs text-on-surface-light lg:hidden"
        >
          <Menu size={18} aria-hidden="true" />
        </button>
        <nav aria-label={t.header.breadcrumb} className="flex items-center gap-gutter-xs font-body text-body-sm">
          <span className="text-muted-light">{t.header.root}</span>
          <span className="text-muted-light">/</span>
          <span className="font-semibold text-primary">{crumb}</span>
        </nav>
      </div>

      <div ref={containerRef} className="flex flex-wrap items-center gap-gutter-sm">
        <div className="relative hidden w-72 md:block" title={t.header.searchSoon}>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-light"
          />
          {/* Aucun endpoint de recherche globale dans le backend : champ inactif en attendant. */}
          <input
            type="search"
            disabled
            placeholder={t.header.search}
            aria-label={t.header.searchSoon}
            className="w-full cursor-not-allowed rounded-base border border-outline-light bg-surface-lavender/40 py-gutter-xs pr-3 pl-9 text-body-sm text-on-surface-light placeholder:text-muted-light"
          />
        </div>

        <span
          suppressHydrationWarning
          className="hidden items-center gap-1 rounded-base bg-surface-lavender px-gutter-sm py-gutter-xs font-mono text-mono-sm text-on-surface-lavender xl:inline-flex"
        >
          {new Intl.DateTimeFormat(lang, { day: "2-digit", month: "short", year: "numeric" }).format(new Date())}
        </span>

        <LanguageSwitcher lang={lang} t={language} tone="light" />

        <div className="relative">
          <button
            type="button"
            aria-label={t.header.help}
            aria-expanded={menu === "help"}
            onClick={() => setMenu(menu === "help" ? null : "help")}
            className={iconButton}
          >
            <CircleHelp size={18} aria-hidden="true" />
          </button>
          {menu === "help" && (
            <div className="absolute top-full right-0 z-40 mt-2 flex w-72 flex-col gap-gutter-sm rounded-md border border-outline-light bg-surface-light p-gutter-md shadow-admin-card">
              <p className="font-title text-title-md text-on-surface-light">{t.header.helpTitle}</p>
              <p className="font-body text-body-sm text-muted-light">{t.header.helpText}</p>
              <a
                href={`mailto:${contactInfo.email}`}
                className="inline-flex items-center gap-gutter-xs font-body text-body-sm font-medium text-primary hover:underline"
              >
                <Mail size={16} aria-hidden="true" />
                {contactInfo.email}
              </a>
            </div>
          )}
        </div>

        {/* Pas de badge de notifications non lues : le backend n'expose pas de notifications. */}
        <Link
          href={withLocale(lang, "/admin/notifications")}
          aria-label={t.header.notifications}
          className={`relative ${iconButton}`}
        >
          <Bell size={18} aria-hidden="true" />
        </Link>

        <div className="relative">
          <button
            type="button"
            aria-label={t.header.userMenu}
            aria-expanded={menu === "user"}
            onClick={() => setMenu(menu === "user" ? null : "user")}
            className="flex cursor-pointer items-center gap-gutter-xs rounded-full border border-outline-light py-1 pr-gutter-sm pl-1 hover:bg-surface-lavender/50"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-sm text-pure-white">
              {user.initials}
            </span>
            <span className="hidden font-body text-body-sm font-medium text-on-surface-light sm:inline">
              {user.name}
            </span>
            <ChevronDown size={16} aria-hidden="true" className="text-muted-light" />
          </button>
          {menu === "user" && (
            <div className="absolute top-full right-0 z-40 mt-2 flex w-56 flex-col rounded-md border border-outline-light bg-surface-light p-gutter-xs shadow-admin-card">
              <Link
                href={withLocale(lang, "/admin/parametres")}
                onClick={() => setMenu(null)}
                className="flex items-center gap-gutter-sm rounded-base px-gutter-sm py-gutter-xs font-body text-body-sm text-on-surface-light hover:bg-surface-lavender/50"
              >
                <Settings size={16} aria-hidden="true" className="text-muted-light" />
                {t.header.settings}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex cursor-pointer items-center gap-gutter-sm rounded-base px-gutter-sm py-gutter-xs text-left font-body text-body-sm text-error hover:bg-surface-lavender/50 disabled:cursor-not-allowed disabled:opacity-75"
              >
                <LogOut size={16} aria-hidden="true" />
                {loggingOut ? t.header.loggingOut : t.header.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
