"use client";

import { ChevronDown, Gem, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  adminBottomItems,
  adminDashboard,
  adminGroups,
  findActiveNav,
  type AdminNavGroupId,
  type AdminNavItem,
} from "@/config/admin-nav";
import { stripLocale, withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type AdminSidebarProps = {
  lang: Locale;
  t: Dictionary["admin"];
  user: { name: string; initials: string };
  open: boolean;
  onClose: () => void;
};

export function AdminSidebar({ lang, t, user, open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const active = findActiveNav(stripLocale(pathname).path);
  const [collapsed, setCollapsed] = useState<Partial<Record<AdminNavGroupId, boolean>>>({});

  const isActive = (item: AdminNavItem) => active?.item.href === item.href;

  return (
    <aside
      id="admin-sidebar"
      className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-72 transform flex-col justify-between border-r border-outline-dark bg-very-dark-purple text-on-surface-dark transition-transform duration-300 lg:static lg:shrink-0 lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div>
        <div className="flex items-center justify-between border-b border-outline-dark px-gutter-lg py-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-base bg-secondary text-on-secondary">
              <Gem size={18} aria-hidden="true" />
            </div>
            <span className="font-display text-title-lg tracking-wider text-pure-white">{t.brand}</span>
          </div>
          <button
            type="button"
            aria-label={t.sidebar.close}
            onClick={onClose}
            className="cursor-pointer p-1 text-lavender hover:text-pure-white lg:hidden"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={t.sidebar.label} className="flex flex-col gap-gutter-md px-gutter-md py-gutter-md">
          <div>
            <Link
              href={withLocale(lang, adminDashboard.href)}
              aria-current={isActive(adminDashboard) ? "page" : undefined}
              onClick={onClose}
              className={`flex items-center gap-gutter-sm rounded-base px-gutter-sm py-gutter-sm font-label text-label-md tracking-wider uppercase ${
                isActive(adminDashboard)
                  ? "bg-secondary text-on-secondary"
                  : "text-pure-white hover:bg-surface-dark-elevated"
              }`}
            >
              <adminDashboard.icon
                size={18}
                aria-hidden="true"
                className={isActive(adminDashboard) ? "" : "text-lavender"}
              />
              <span>{t.sidebar.dashboard}</span>
            </Link>
          </div>

          {adminGroups.map((group) => {
            const isCollapsed = collapsed[group.id] === true;
            return (
              <div key={group.id}>
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  aria-controls={`submenu-${group.id}`}
                  onClick={() => setCollapsed((state) => ({ ...state, [group.id]: !isCollapsed }))}
                  className="mb-gutter-xs flex w-full cursor-pointer items-center justify-between px-gutter-sm font-label text-label-sm tracking-wider text-lavender uppercase hover:text-pure-white"
                >
                  <span>{t.sidebar.groups[group.id]}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                  />
                </button>
                <div id={`submenu-${group.id}`} hidden={isCollapsed} className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const current = isActive(item);
                    return (
                      <Link
                        key={item.href}
                        href={withLocale(lang, item.href)}
                        aria-current={current ? "page" : undefined}
                        onClick={onClose}
                        className={`flex items-center gap-gutter-sm rounded-base px-gutter-sm font-body text-body-sm ${
                          current
                            ? "bg-secondary py-gutter-sm font-medium text-on-secondary"
                            : "py-gutter-xs text-pure-white hover:bg-surface-dark-elevated"
                        }`}
                      >
                        <item.icon size={18} aria-hidden="true" className={current ? "" : "text-lavender"} />
                        <span>{t.sidebar.items[item.id as keyof typeof t.sidebar.items]}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="flex flex-col gap-1 border-t border-outline-dark pt-gutter-xs">
            {adminBottomItems.map((item) => {
              const current = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={withLocale(lang, item.href)}
                  aria-current={current ? "page" : undefined}
                  onClick={onClose}
                  className={`flex items-center gap-gutter-sm rounded-base px-gutter-sm py-gutter-xs font-label text-label-md tracking-wider uppercase ${
                    current ? "bg-secondary text-on-secondary" : "text-pure-white hover:bg-surface-dark-elevated"
                  }`}
                >
                  <item.icon size={18} aria-hidden="true" className={current ? "" : "text-lavender"} />
                  <span>{t.sidebar[item.id as "notifications" | "settings"]}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="border-t border-outline-dark bg-surface-dark-elevated/60 p-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-label text-label-md text-pure-white">
            {user.initials}
          </div>
          <div className="min-w-0">
            <p className="truncate font-body text-body-sm font-semibold text-pure-white">{user.name}</p>
            <p className="truncate font-label text-label-sm text-lavender">{t.roleLabel}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
