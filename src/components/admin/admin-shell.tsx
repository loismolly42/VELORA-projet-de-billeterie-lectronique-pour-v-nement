"use client";

import { useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";

type AdminShellProps = {
  lang: Locale;
  t: Dictionary["admin"];
  language: Dictionary["language"];
  user: { name: string; initials: string };
  children: ReactNode;
};

// Coquille commune à toutes les pages de l'administration : sidebar + en-tête + contenu.
export function AdminShell({ lang, t, language, user, children }: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-admin-bg font-body text-on-surface-light">
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-very-dark-purple/60 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}
      <AdminSidebar lang={lang} t={t} user={user} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          lang={lang}
          t={t}
          language={language}
          user={user}
          onOpenSidebar={() => setDrawerOpen(true)}
        />
        {children}
      </div>
    </div>
  );
}
