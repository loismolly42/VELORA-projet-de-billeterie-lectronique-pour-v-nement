"use client";

import { Eye, QrCode, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { fill } from "@/features/event-management/components/ui";
import { field, ghostButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import type { Row } from "./data";

const PER_PAGE = 5;
type Texts = AdminTexts["invitations"];
type Format = { day: (value: Date | null) => string; time: (value: Date | null) => string };

const badge = "inline-block rounded-full px-2 py-0.5 font-label text-label-sm whitespace-nowrap";
const tone = { good: "bg-success/15 text-on-success", info: "bg-surface-lavender text-on-surface-lavender", bad: "bg-error/10 text-error", quiet: "bg-outline-light/50 text-muted-light" };
const answerTone = { CONFIRME: tone.good, DECLINE: tone.bad, ATTENTE: tone.info };
const ticketTone = { VALIDE: tone.good, UTILISE: tone.info, ANNULE: tone.bad, INVALIDE: tone.bad, AUCUN: tone.quiet };

const options = (rows: Row[], id: (row: Row) => string | number | null, name: (row: Row) => string) =>
  [...new Map(rows.filter((row) => id(row) !== null).map((row) => [String(id(row)), name(row)]))].sort((a, b) => a[1].localeCompare(b[1]));

export function Select({ label, all, value, onChange, items }: { label: string; all: string; value: string; onChange: (value: string) => void; items: [string, string][] }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} sm:w-auto sm:max-w-56`}>
      <option value="">{all}</option>
      {items.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search size={15} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-light" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${field} pl-9`} />
    </div>
  );
}

/** Tableau paginé ; chaque ligne devient une carte sous 768 px. */
export function Table<Item extends { id: number }>({ t, columns, rows, cells, page, setPage }: {
  t: Pick<Texts, "empty" | "showing" | "pagination" | "previous" | "next">;
  columns: string[]; rows: Item[]; cells: (row: Item) => ReactNode[]; page: number; setPage: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  if (!rows.length) return <p className="py-gutter-lg text-center font-body text-body-sm text-muted-light">{t.empty}</p>;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left font-body text-body-sm max-md:block">
          <thead className="max-md:sr-only">
            <tr className="border-y border-outline-light bg-surface-lavender/30">
              {columns.map((column) => <th key={column} scope="col" className="px-gutter-sm py-gutter-xs font-label text-label-sm uppercase text-muted-light">{column}</th>)}
            </tr>
          </thead>
          <tbody className="max-md:block">
            {shown.map((row) => (
              <tr key={row.id} className="border-b border-outline-light max-md:mb-gutter-sm max-md:block max-md:rounded-base max-md:border max-md:p-gutter-sm">
                {cells(row).map((cell, i) => (
                  <td key={columns[i]} className="px-gutter-sm py-gutter-sm align-middle max-md:flex max-md:justify-between max-md:gap-gutter-md max-md:px-0 max-md:py-1 max-md:text-right">
                    <span aria-hidden="true" className="font-label text-label-sm text-muted-light md:hidden">{columns[i]}</span>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm font-body text-body-sm">
        <p>{fill(t.showing, { from: (current - 1) * PER_PAGE + 1, to: (current - 1) * PER_PAGE + shown.length, total: rows.length })}</p>
        <nav aria-label={t.pagination} className="flex items-center gap-gutter-xs">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)} className={`${ghostButton} ${small}`}>{t.previous}</button>
          <span className="px-gutter-xs font-label text-label-sm">{current} / {pages}</span>
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)} className={`${ghostButton} ${small}`}>{t.next}</button>
        </nav>
      </div>
    </>
  );
}

const matches = (query: string, ...values: string[]) => values.join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());

export function RegistryTable({ t, rows, format, onView, onQr }: { t: Texts; rows: Row[]; format: Format; onView: (row: Row) => void; onQr: (row: Row) => void }) {
  const [filters, setFilters] = useState({ search: "", event: "", organisation: "", ticket: "" });
  const [page, setPage] = useState(1);
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
  const found = rows.filter((row) => matches(filters.search, row.guest, row.reference, row.event)
    && (!filters.event || String(row.eventId) === filters.event)
    && (!filters.organisation || String(row.organisationId) === filters.organisation)
    && (!filters.ticket || row.ticket === filters.ticket));
  const icon = `${ghostButton} h-8 w-8`;

  return (
    <section aria-label={t.registry.title} className={`${surface} p-gutter-md`}>
      <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
        <div>
          <h2 className="font-display text-title-lg">{t.registry.title}</h2>
          <p className="font-body text-body-sm text-muted-light">{t.registry.subtitle}</p>
        </div>
        <SearchBox label={t.registry.search} value={filters.search} onChange={(search) => set({ search })} />
      </div>
      <div className="my-gutter-sm flex flex-col gap-gutter-xs sm:flex-row sm:flex-wrap">
        <Select label={t.columns.event} all={t.registry.allEvents} value={filters.event} onChange={(event) => set({ event })} items={options(rows, (r) => r.eventId, (r) => r.event)} />
        <Select label={t.columns.organiser} all={t.registry.allOrganisers} value={filters.organisation} onChange={(organisation) => set({ organisation })} items={options(rows, (r) => r.organisationId, (r) => r.organisation)} />
        <Select label={t.columns.ticket} all={t.registry.allStatuses} value={filters.ticket} onChange={(ticket) => set({ ticket })} items={Object.entries(t.tickets)} />
      </div>
      <Table
        t={t} rows={found} page={page} setPage={setPage}
        columns={[t.columns.reference, t.columns.guest, t.columns.event, t.columns.organiser, t.columns.type, t.columns.created, t.columns.distribution, t.columns.ticket, t.columns.rsvp, t.columns.actions]}
        cells={(row) => [
          <span key="r" className="font-mono text-mono-sm break-all text-primary">{row.reference}</span>,
          <span key="g" className="font-semibold">{row.guest || t.anonymous}</span>,
          row.event,
          row.organisation,
          row.nominative ? t.nominative : t.notNominative,
          format.day(row.created),
          <span key="d" className={`${badge} ${row.sent ? tone.info : tone.quiet}`}>{row.sent ? t.sent : t.notSent}</span>,
          <span key="t" className={`${badge} ${ticketTone[row.ticket]}`}>{t.tickets[row.ticket]}</span>,
          <span key="a" className={`${badge} ${answerTone[row.answer]}`}>{t.answers[row.answer]}</span>,
          <span key="x" className="flex justify-end gap-1">
            <button type="button" onClick={() => onView(row)} aria-label={fill(t.view, { ref: row.reference })} className={icon}><Eye size={15} aria-hidden="true" /></button>
            <button type="button" disabled={!row.code} onClick={() => onQr(row)} aria-label={fill(t.showQr, { ref: row.reference })} className={icon}><QrCode size={15} aria-hidden="true" /></button>
          </span>,
        ]}
      />
    </section>
  );
}

export function DistributionTable({ t, rows, format, channelName }: { t: Texts; rows: Row[]; format: Format; channelName: (row: Row) => string }) {
  const [filters, setFilters] = useState({ search: "", channel: "", answer: "" });
  const [page, setPage] = useState(1);
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
  const found = rows.filter((row) => matches(filters.search, row.guest, row.event)
    && (!filters.channel || row.channel === filters.channel)
    && (!filters.answer || row.answer === filters.answer));
  const status = (row: Row) => (row.answer === "CONFIRME" ? t.status.confirmed : row.answer === "DECLINE" ? t.status.declined : row.sent ? t.status.waiting : t.notSent);

  return (
    <section aria-label={t.distribution.title} className={`${surface} p-gutter-md`}>
      <div className="mb-gutter-sm flex flex-wrap items-start justify-between gap-gutter-sm">
        <div>
          <h2 className="font-display text-title-lg">{t.distribution.title}</h2>
          <p className="font-body text-body-sm text-muted-light">{t.distribution.subtitle}</p>
        </div>
        <div className="flex w-full flex-col gap-gutter-xs sm:w-auto sm:flex-row sm:flex-wrap">
          <SearchBox label={t.distribution.search} value={filters.search} onChange={(search) => set({ search })} />
          <Select label={t.columns.channel} all={t.distribution.allChannels} value={filters.channel} onChange={(channel) => set({ channel })} items={options(rows, (r) => r.channel, channelName)} />
          <Select label={t.columns.answer} all={t.distribution.allAnswers} value={filters.answer} onChange={(answer) => set({ answer })} items={Object.entries(t.answers)} />
        </div>
      </div>
      <Table
        t={t} rows={found} page={page} setPage={setPage}
        columns={[t.columns.guest, t.columns.event, t.columns.channel, t.columns.sentAt, t.columns.viewedAt, t.columns.answer, t.columns.answeredAt, t.columns.status]}
        cells={(row) => [
          <span key="g" className="font-semibold">{row.guest || t.anonymous}</span>,
          row.event,
          channelName(row),
          format.time(row.sent),
          <span key="v" title={t.untracked} className="text-muted-light">—</span>,
          <span key="a" className={`${badge} ${answerTone[row.answer]}`}>{t.answers[row.answer]}</span>,
          format.time(row.answered),
          <span key="s" className="font-semibold">{status(row)}</span>,
        ]}
      />
    </section>
  );
}
