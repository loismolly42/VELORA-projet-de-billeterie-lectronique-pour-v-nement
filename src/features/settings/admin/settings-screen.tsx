"use client";

import { Bell, Briefcase, CalendarCheck, History, Lock, Palette, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Notice } from "@/features/event-management/components/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { NotificationsTab, SecurityTab } from "./account-tabs";
import { GeneralTab, SalesTab } from "./editable-tabs";
import { IdentityTab, JournalTab, RulesTab } from "./info-tabs";

// Paramètres de la plateforme (maquette « Paramètres »).
const TABS = [
  ["general", SlidersHorizontal], ["identity", Palette], ["security", Lock], ["notifications", Bell],
  ["sales", Briefcase], ["rules", CalendarCheck], ["journal", History],
] as const;
type Tab = (typeof TABS)[number][0];

export function AdminSettingsScreen({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).settings;
  const [tab, setTab] = useState<Tab>("general");
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const notify = (text: string, error?: boolean) => setNotice({ text, error });
  const open = (next: Tab) => { setTab(next); setNotice(null); };

  return (
    <>
      <header>
        <h1 className="font-display text-headline-md">{t.title}</h1>
        <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
      </header>
      {notice && (
        <div className="fixed right-3 bottom-3 left-3 z-40 sm:left-auto sm:max-w-md">
          <Notice message={notice.text} error={notice.error} closeLabel={t.close} onClose={() => setNotice(null)} />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-gutter-lg lg:flex-row lg:items-start">
        <nav aria-label={t.tabsLabel} className="flex min-w-0 gap-1 overflow-x-auto pb-1 lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-visible">
          {TABS.map(([key, Icon]) => (
            <button key={key} type="button" aria-current={tab === key ? "page" : undefined} onClick={() => open(key)}
              className={`flex shrink-0 cursor-pointer items-center gap-gutter-sm rounded-base px-gutter-sm py-gutter-sm text-left font-label text-label-md whitespace-nowrap ${tab === key ? "bg-secondary text-on-secondary" : "hover:bg-surface-lavender"}`}>
              <Icon size={16} aria-hidden="true" /> {t.tabs[key]}
            </button>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col gap-gutter-lg">
          {tab === "general" && <GeneralTab lang={lang} t={t} notify={notify} />}
          {tab === "identity" && <IdentityTab t={t} />}
          {tab === "security" && <SecurityTab t={t} notify={notify} />}
          {tab === "notifications" && <NotificationsTab t={t} notify={notify} />}
          {tab === "sales" && <SalesTab lang={lang} t={t} notify={notify} />}
          {tab === "rules" && <RulesTab t={t} />}
          {tab === "journal" && <JournalTab lang={lang} t={t} />}
        </div>
      </div>
    </>
  );
}
