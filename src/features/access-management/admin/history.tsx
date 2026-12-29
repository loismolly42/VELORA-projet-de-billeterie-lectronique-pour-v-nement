"use client";

import { useState } from "react";
import { fill } from "@/features/event-management/components/ui";
import { SearchBox, Select, Table } from "@/features/invitation-management/admin/tables";
import { AdminModal, surface } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { sameDay, type Check } from "./data";

const badges: Record<string, string> = {
  ACCEPTE: "bg-success/15 text-on-success",
  DEJA_UTILISE: "bg-[#FFEDD5] text-[#9A3412]",
  EXPIRE: "bg-error/10 text-error",
  INVALIDE: "bg-error/10 text-error",
};

type Props = { t: AdminTexts["control"]; locale: string; types: Record<string, string>; checks: Check[]; now: number };

export function History({ t, locale, types, checks, now }: Props) {
  const [filters, setFilters] = useState({ search: "", event: "", date: "", result: "" });
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<Check | null>(null);
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };

  const needle = filters.search.trim().toLocaleLowerCase();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const found = checks.filter((check) => `${check.reference} ${check.guest}`.toLocaleLowerCase().includes(needle)
    && (!filters.event || String(check.eventId) === filters.event)
    && (!filters.result || check.result === filters.result)
    && (!filters.date || (filters.date === "today" ? sameDay(check.at, new Date(now)) : check.at >= weekStart)));
  const events = [...new Map(checks.map((check) => [String(check.eventId), check.event]))].sort((a, b) => a[1].localeCompare(b[1]));

  const when = (check: Check) => check.at.toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const actor = (check: Check) => (check.agent === null ? t.admin : check.agent || t.agent);
  const resultName = (value: string) => t.results[value as keyof typeof t.results] ?? value;
  const badge = (check: Check) => (
    <span className={`inline-block rounded-full px-2.5 py-0.5 font-label text-label-sm whitespace-nowrap ${badges[check.result] ?? badges.INVALIDE}`}>{resultName(check.result)}</span>
  );

  return (
    <section aria-label={t.history} className={`${surface} p-gutter-md`}>
      <div className="mb-gutter-sm flex flex-wrap items-start justify-between gap-gutter-sm">
        <div>
          <h2 className="font-display text-title-lg">{t.history}</h2>
          <p className="font-body text-body-sm text-muted-light">{t.historyHint}</p>
        </div>
        <div className="flex w-full flex-col gap-gutter-xs sm:flex-row sm:flex-wrap xl:w-auto">
          <SearchBox label={t.search} value={filters.search} onChange={(search) => set({ search })} />
          <Select label={t.event} all={t.allEvents} value={filters.event} onChange={(event) => set({ event })} items={events} />
          <Select label={t.date} all={t.allDates} value={filters.date} onChange={(date) => set({ date })} items={[["today", t.today], ["week", t.week]]} />
          <Select label={t.result} all={t.allResults} value={filters.result} onChange={(result) => set({ result })} items={Object.entries(t.results)} />
        </div>
      </div>

      <Table
        t={{ empty: t.empty, showing: t.showing, pagination: t.pagination, previous: t.previousPage, next: t.nextPage }}
        rows={found} page={page} setPage={setPage}
        columns={[t.reference, t.guest, t.event, t.organiser, t.when, t.result, t.actor]}
        cells={(check) => [
          <button key="r" type="button" onClick={() => setDetail(check)} aria-label={fill(t.open, { ref: check.reference })} className="cursor-pointer font-mono text-mono-sm whitespace-nowrap text-primary underline underline-offset-2">{check.reference}</button>,
          <span key="g" className="font-semibold">{check.guest || t.unknownGuest}</span>,
          check.event,
          check.organisation,
          when(check),
          <span key="s">{badge(check)}</span>,
          actor(check),
        ]}
      />

      {detail && (
        <AdminModal title={t.detail} subtitle={detail.reference} closeLabel={t.close} onClose={() => setDetail(null)}>
          <dl className="mt-gutter-md flex flex-col gap-2.5 font-body text-body-sm">
            {[
              [t.guest, detail.guest || t.unknownGuest], [t.type, types[detail.type] ?? (detail.type || "—")],
              [t.event, detail.event], [t.organiser, detail.organisation], [t.result, resultName(detail.result)],
              [t.when, when(detail)], [t.by, actor(detail)], [t.device, detail.device ?? "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-gutter-md">
                <dt className="text-muted-light">{label}</dt>
                <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </AdminModal>
      )}
    </section>
  );
}
