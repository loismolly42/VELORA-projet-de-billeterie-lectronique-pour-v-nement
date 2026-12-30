"use client";

import { Ban, CalendarClock, CircleCheck, Pencil, PartyPopper, Radio, RotateCcw, Ticket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, useCommerce } from "@/features/commercial/admin/data";
import { SearchBox, Select, Table } from "@/features/invitation-management/admin/tables";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import { withLocale, type Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { Badge, fill, Notice } from "../components/ui";
import type { EventPhase } from "../types";
import { EditEventDialog, EventStatusDialog } from "./event-dialogs";
import { CategoryDonut, CreationsChart, StatusBars } from "./overview-charts";
import { creationsByMonth, inPeriod, loadOverview, type EventRow, type Period } from "./overview-data";

type Dialog = { kind: "view" | "edit" | "status"; row: EventRow };
type Sort = "date" | "invitations" | "used";

const tones = { draft: "soft", upcoming: "soft", ongoing: "solid", finished: "outline", cancelled: "error" } as const;

/** Vue d'ensemble des événements de la plateforme (maquette « Gestion des événements »). */
export function AdminEventsScreen({ lang }: { lang: Locale }) {
  const texts = adminTexts(lang).sheet;
  const t = texts.overview;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const { data, failed, reload } = useCommerce(loadOverview);
  const [filters, setFilters] = useState({ search: "", period: "all", category: "", status: "" });
  const [sort, setSort] = useState<Sort>("date");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState("");
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };

  const header = (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 className="font-display text-headline-md">{t.title}</h1>
        <p className="font-body text-body-sm text-muted-light">{t.subtitle}</p>
      </div>
      <SearchBox label={t.search} value={filters.search} onChange={(search) => set({ search })} />
    </header>
  );
  if (!data) {
    return (
      <>
        {header}
        {failed ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span className="font-body text-body-sm">{texts.loadError}</span>
            <button type="button" onClick={() => void reload()} className={`${ghostButton} ${medium}`}>{texts.retry}</button>
          </div>
        ) : <p role="status" className="font-body text-body-sm text-muted-light">{texts.loading}</p>}
      </>
    );
  }

  const now = new Date();
  const total = data.length;
  const percent = (value: number) => `${(total ? (value / total) * 100 : 0).toLocaleString(locale, { maximumFractionDigits: 1 })} %`;
  const count = (test: (row: EventRow) => boolean) => data.filter(test).length;
  const phase = (...phases: EventPhase[]) => count((r) => phases.includes(r.phase));
  const category = (row: EventRow) => texts.eventTypes[row.event.type_evenement as keyof typeof texts.eventTypes] ?? row.event.type_evenement;
  const day = (value: Date) => value.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

  const months = creationsByMonth(data, locale, now);
  const thisMonth = months[5].value;
  const lastMonth = months[4].value;
  const soon = count((r) => (r.phase === "draft" || r.phase === "upcoming") && r.start.getTime() - now.getTime() <= 30 * 86_400_000);
  const ongoing = phase("ongoing");
  const kpis = [
    { label: t.kpi.total, value: total.toLocaleString(locale), icon: PartyPopper, note: lastMonth ? fill(t.kpi.trend, { p: `${thisMonth >= lastMonth ? "+" : ""}${Math.round(((thisMonth - lastMonth) / lastMonth) * 100)}` }) : fill(t.kpi.createdThisMonth, { n: thisMonth }) },
    { label: t.kpi.upcoming, value: String(phase("draft", "upcoming")), icon: CalendarClock, note: fill(t.kpi.soon, { n: soon }) },
    { label: t.kpi.ongoing, value: String(ongoing), icon: Radio, note: ongoing ? t.kpi.accessActive : t.kpi.noneNow },
    { label: t.kpi.finished, value: String(phase("finished")), icon: CircleCheck, note: fill(t.kpi.share, { p: percent(phase("finished")) }) },
  ];

  const bar = (label: string, value: number, color: string) => ({ label, percent: total ? (value / total) * 100 : 0, text: percent(value), color });
  const statusParts = [
    bar(texts.phases.finished, phase("finished"), "bg-primary"),
    bar(texts.phases.upcoming, phase("upcoming"), "bg-secondary"),
    bar(t.ongoingOrPending, phase("ongoing", "draft"), "bg-bright-violet"),
    bar(texts.phases.cancelled, phase("cancelled"), "bg-error"),
  ];

  const byType = new Map<string, number>();
  for (const row of data) byType.set(category(row), (byType.get(category(row)) ?? 0) + 1);
  const ranked = [...byType].sort((a, b) => b[1] - a[1]);
  // Au-delà de quatre catégories, les plus rares sont regroupées.
  const slices = ranked.length > 4 ? [...ranked.slice(0, 3), [t.others, ranked.slice(3).reduce((sum, [, n]) => sum + n, 0)] as [string, number]] : ranked;

  const needle = filters.search.trim().toLocaleLowerCase();
  const found = data
    .filter((r) => `${r.event.nom} ${r.organiser} ${r.event.lieu}`.toLocaleLowerCase().includes(needle)
      && inPeriod(r, filters.period as Period, now)
      && (!filters.category || r.event.type_evenement === filters.category)
      && (!filters.status || r.phase === filters.status))
    .sort((a, b) => (sort === "date" ? b.start.getTime() - a.start.getTime() : b[sort] - a[sort]));
  const years = [...new Set(data.map((r) => r.start.getFullYear()))].sort();
  const categories = [...new Map(data.map((r) => [r.event.type_evenement, category(r)]))];

  const saved = async (message: string) => { setDialog(null); await reload(); setNotice(message); };
  const badge = (row: EventRow) => <Badge tone={tones[row.phase]}>{texts.phases[row.phase]}</Badge>;
  const sheet = (row: EventRow, anchor = "") => withLocale(lang, `/admin/evenements/${row.id}`) + anchor;
  const icon = `${ghostButton} h-8 w-8`;

  const actions = (row: EventRow) => {
    const cancelled = row.phase === "cancelled";
    const label = (text: string) => ({ "aria-label": `${text} : ${row.event.nom}`, title: text });
    return (
      <span key="x" className="flex flex-wrap items-center justify-end gap-1">
        <button type="button" onClick={() => setDialog({ kind: "view", row })} className={`${ghostButton} ${small}`}>{t.view}</button>
        <button type="button" onClick={() => setDialog({ kind: "edit", row })} {...label(texts.actions.edit)} className={icon}><Pencil size={15} aria-hidden="true" /></button>
        <Link href={sheet(row, "#invitations")} {...label(t.tickets)} className={icon}><Ticket size={15} aria-hidden="true" /></Link>
        <button type="button" disabled={row.phase === "finished"} onClick={() => setDialog({ kind: "status", row })} {...label(cancelled ? texts.actions.restore : texts.actions.cancel)} className={`${icon} ${cancelled ? "" : "text-error"}`}>
          {cancelled ? <RotateCcw size={15} aria-hidden="true" /> : <Ban size={15} aria-hidden="true" />}
        </button>
      </span>
    );
  };

  const line = (label: string, value: string, wide = false) => (
    <div className={wide ? "col-span-2" : ""}>
      <dt className="text-muted-light">{label}</dt>
      <dd className="font-semibold break-words">{value}</dd>
    </div>
  );

  return (
    <>
      {header}
      <div className="flex flex-col gap-gutter-xs sm:flex-row sm:flex-wrap">
        <select aria-label={t.period} value={filters.period} onChange={(e) => set({ period: e.target.value })} className={`${field} sm:w-auto`}>
          <option value="all">{t.allPeriods}</option>
          <option value="week">{t.week}</option>
          <option value="month">{t.month}</option>
          {years.map((year) => <option key={year} value={year}>{year}</option>)}
        </select>
        <Select label={t.columns.category} all={t.allCategories} value={filters.category} onChange={(value) => set({ category: value })} items={categories} />
        <Select label={t.columns.status} all={t.allStatuses} value={filters.status} onChange={(status) => set({ status })} items={Object.entries(texts.phases)} />
      </div>
      {notice && <Notice message={notice} closeLabel={texts.close} onClose={() => setNotice("")} />}

      <ul aria-label={t.stats} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)}
      </ul>

      <section aria-label={t.analysis} className="grid gap-gutter-md lg:grid-cols-3">
        <CreationsChart label={t.creations} months={months} />
        <StatusBars label={t.byStatus} parts={statusParts} />
        <CategoryDonut label={t.byCategory} total={total} empty={t.empty} parts={slices.map(([label, value]) => ({ label, value, text: percent(value) }))} />
      </section>

      <section aria-label={t.follow} className={`${surface} p-gutter-md`}>
        <div className="mb-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-display text-title-lg">{t.follow}</h2>
          <label className="flex items-center gap-gutter-xs font-label text-label-sm whitespace-nowrap text-muted-light">
            {t.sortBy}
            <select value={sort} onChange={(e) => { setSort(e.target.value as Sort); setPage(1); }} className={`${field} w-auto text-on-surface-light`}>
              {(["date", "invitations", "used"] as const).map((key) => <option key={key} value={key}>{t.sorts[key]}</option>)}
            </select>
          </label>
        </div>
        <Table
          t={{ empty: data.length ? t.noMatch : t.empty, showing: texts.invitations.showing, pagination: texts.invitations.pagination, previous: texts.invitations.previous, next: texts.invitations.next }}
          rows={found} page={page} setPage={setPage}
          columns={[t.columns.event, texts.organiser, t.columns.category, t.columns.date, t.columns.place, t.columns.invitations, t.columns.used, t.columns.status, t.columns.actions]}
          cells={(row) => [
            <Link key="n" href={sheet(row)} className="font-semibold break-words hover:text-primary">{row.event.nom}</Link>,
            <span key="o">{row.organiser}{row.phone && <span className="block font-mono text-mono-sm whitespace-nowrap text-muted-light">{row.phone}</span>}</span>,
            category(row),
            <span key="d" className="tabular-nums">{day(row.start)}</span>,
            <span key="p" className="text-muted-light">{row.event.lieu}</span>,
            <span key="i" className="tabular-nums">{row.invitations}</span>,
            <span key="u" className="tabular-nums whitespace-nowrap">{row.used} / {row.tickets}</span>,
            <span key="s">{badge(row)}</span>,
            actions(row),
          ]}
        />
      </section>

      {dialog?.kind === "view" && (
        <AdminModal title={dialog.row.event.nom} subtitle={`${texts.organiser} : ${dialog.row.organiser}`} closeLabel={texts.close} onClose={() => setDialog(null)}>
          <dl className="my-gutter-md grid grid-cols-2 gap-gutter-sm rounded-base border border-outline-light bg-surface-lavender/30 p-gutter-md font-body text-body-sm">
            {line(t.columns.category, category(dialog.row))}
            {line(t.columns.status, texts.phases[dialog.row.phase])}
            {line(t.columns.date, dialog.row.start.toLocaleString(locale, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }))}
            {line(t.columns.place, dialog.row.event.lieu)}
            {line(t.offer, dialog.row.paid ? [dialog.row.packs, money(dialog.row.amount, lang)].filter(Boolean).join(" • ") : texts.commercial.none, true)}
          </dl>
          <div className="flex flex-wrap justify-end gap-gutter-xs">
            <button type="button" onClick={() => setDialog(null)} className={`${ghostButton} ${medium}`}>{texts.close}</button>
            <Link href={sheet(dialog.row)} className={`${primaryButton} ${medium}`}>{t.openSheet}</Link>
          </div>
        </AdminModal>
      )}
      {dialog?.kind === "edit" && <EditEventDialog t={texts} event={dialog.row.event} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog?.kind === "status" && <EventStatusDialog t={texts} event={dialog.row.event} onClose={() => setDialog(null)} onSaved={saved} />}
    </>
  );
}
