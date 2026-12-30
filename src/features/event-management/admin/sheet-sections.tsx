"use client";

import { Info, RotateCcw } from "lucide-react";
import { useState } from "react";
import { initialsOf } from "@/components/organizer/shell-frame";
import { SearchBox, Select, Table } from "@/features/invitation-management/admin/tables";
import { ghostButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { shortCode } from "../tickets";
import { fill } from "../components/ui";
import { activity, indicators, type Sheet } from "./data";

type Props = { t: AdminTexts["sheet"]; locale: string; sheet: Sheet };

const badge = "inline-block rounded-full px-2 py-0.5 font-label text-label-sm whitespace-nowrap";
const tone = { good: "bg-success/15 text-on-success", info: "bg-surface-lavender text-on-surface-lavender", bad: "bg-error/10 text-error", quiet: "bg-outline-light/50 text-muted-light" };
const answerTone = { CONFIRME: tone.good, DECLINE: tone.bad, ATTENTE: tone.info };
const ticketTone = { VALIDE: tone.good, UTILISE: tone.info, ANNULE: tone.bad, EXPIRE: tone.bad, AUCUN: tone.quiet };
const heading = "font-display text-title-lg";
const hint = "font-body text-body-sm text-muted-light";
const moment = (locale: string, at: Date) => at.toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function InvitationsSection({ t, locale, sheet }: Props) {
  const [filters, setFilters] = useState({ search: "", answer: "", ticket: "" });
  const [page, setPage] = useState(1);
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };
  const needle = filters.search.trim().toLocaleLowerCase();
  const found = sheet.rows.filter((row) => `${row.reference} ${row.guest}`.toLocaleLowerCase().includes(needle)
    && (!filters.answer || row.answer === filters.answer)
    && (!filters.ticket || row.ticket === filters.ticket));
  const x = t.invitations;

  return (
    <section id="invitations" aria-label={x.title} className={`${surface} scroll-mt-24 p-gutter-md`}>
      <div className="mb-gutter-sm flex flex-wrap items-start justify-between gap-gutter-sm">
        <div>
          <h2 className={heading}>{x.title}</h2>
          <p className={hint}>{x.hint}</p>
        </div>
        <div className="flex w-full flex-col gap-gutter-xs sm:flex-row sm:flex-wrap xl:w-auto">
          <SearchBox label={x.search} value={filters.search} onChange={(search) => set({ search })} />
          <Select label={x.columns.rsvp} all={x.allAnswers} value={filters.answer} onChange={(answer) => set({ answer })} items={Object.entries(t.answers)} />
          <Select label={x.columns.ticket} all={x.allTickets} value={filters.ticket} onChange={(ticket) => set({ ticket })} items={Object.entries(t.tickets)} />
          {(filters.search || filters.answer || filters.ticket) && (
            <button type="button" onClick={() => set({ search: "", answer: "", ticket: "" })} className={`${ghostButton} ${small}`}><RotateCcw size={14} aria-hidden="true" /> {x.reset}</button>
          )}
        </div>
      </div>
      <Table
        t={{ empty: sheet.rows.length ? x.noMatch : x.none, showing: x.showing, pagination: x.pagination, previous: x.previous, next: x.next }}
        rows={found} page={page} setPage={setPage}
        columns={[x.columns.reference, x.columns.guest, x.columns.type, x.columns.created, x.columns.distribution, x.columns.ticket, x.columns.rsvp, x.columns.scans]}
        cells={(row) => [
          <span key="r" className="font-mono text-mono-sm break-all text-primary">{row.reference}</span>,
          <span key="g" className="font-semibold">{row.guest || t.anonymous}</span>,
          t.ticketTypes[row.type as keyof typeof t.ticketTypes] ?? row.type,
          row.created.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }),
          <span key="d" className={`${badge} ${row.sent ? tone.info : tone.quiet}`}>{row.sent ? t.sent : t.notSent}</span>,
          <span key="t" className={`${badge} ${ticketTone[row.ticket]}`}>{t.tickets[row.ticket]}</span>,
          <span key="a" className={`${badge} ${answerTone[row.answer]}`}>{t.answers[row.answer]}</span>,
          <span key="s" className="tabular-nums">{row.scans}</span>,
        ]}
      />
    </section>
  );
}

export function AccessSection({ t, locale, sheet }: Props) {
  const n = indicators(sheet);
  const x = t.access;
  const counters = [[x.entries, n.entries], [x.used, n.used], [x.unused, n.active], [x.refused, n.refused], [x.reused, n.reused]] as const;
  const scans = [...sheet.scans].sort((a, b) => b.date_heure_scan.localeCompare(a.date_heure_scan)).slice(0, 6);

  return (
    <section id="controle" aria-label={x.title} className={`${surface} scroll-mt-24 p-gutter-md`}>
      <h2 className={heading}>{x.title}</h2>
      <p className={hint}>{x.hint}</p>
      <dl className="my-gutter-sm grid grid-cols-2 gap-gutter-sm md:grid-cols-5">
        {counters.map(([label, value]) => (
          <div key={label} className="rounded-base border border-outline-light bg-surface-lavender/25 p-gutter-sm">
            <dt className={hint}>{label}</dt>
            <dd className="font-display text-title-lg tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-gutter-md lg:grid-cols-2">
        <div className="min-w-0">
          <h3 className="mb-gutter-xs font-label text-label-md uppercase">{x.history}</h3>
          {scans.length === 0 ? (
            <p className={`${hint} flex gap-gutter-xs`}><Info size={16} aria-hidden="true" className="shrink-0" /> {x.noScan}</p>
          ) : (
            <ul className="divide-y divide-outline-light rounded-base border border-outline-light">
              {scans.map((scan) => (
                <li key={scan.id} className="flex flex-wrap items-center justify-between gap-gutter-xs p-gutter-sm font-body text-body-sm">
                  <span><span className="font-mono text-mono-sm">{scan.billet?.code_unique ? shortCode({ code_unique: scan.billet.code_unique }) : "—"}</span> • {x.results[scan.resultat as keyof typeof x.results] ?? scan.resultat}</span>
                  <span className="text-muted-light">{moment(locale, new Date(scan.date_heure_scan))}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="mb-gutter-xs font-label text-label-md uppercase">{x.agents}</h3>
          {sheet.agents.length === 0 ? <p className={hint}>{x.noAgent}</p> : (
            <ul className="divide-y divide-outline-light rounded-base border border-outline-light">
              {sheet.agents.map((agent) => (
                <li key={agent.id} className="flex items-center gap-gutter-sm p-gutter-sm">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-label text-label-sm text-pure-white">{initialsOf(agent.name)}</span>
                  <span className="min-w-0 flex-1 truncate font-body text-body-sm font-semibold">{agent.name}</span>
                  <span className={`${badge} ${agent.status === "ACTIF" ? tone.good : tone.quiet}`}>{x.statuses[agent.status as keyof typeof x.statuses] ?? agent.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

export function ActivitySection({ t, locale, sheet }: Props) {
  const x = t.activity;
  const text = (entry: ReturnType<typeof activity>[number]) => {
    switch (entry.kind) {
      case "created": return x.created;
      case "order": return fill(x.order, { label: entry.label });
      case "payment": return fill(x.payment, { label: t.methods[entry.label as keyof typeof t.methods] ?? entry.label });
      case "generated": return fill(x.generated, { n: entry.count });
      case "sent": return fill(x.sent, { n: entry.count });
      case "answer": return fill(entry.accepted ? x.accepted : x.declined, { label: entry.label });
      case "agents": return fill(x.agents, { n: entry.count });
      case "audit": return entry.label;
    }
  };

  return (
    <section id="activite" aria-label={x.title} className={`${surface} scroll-mt-24 p-gutter-md`}>
      <h2 className={heading}>{x.title}</h2>
      <p className={hint}>{x.hint}</p>
      <ol className="mt-gutter-sm flex flex-col">
        {activity(sheet).map((entry, i) => (
          <li key={i} className="flex flex-wrap items-baseline justify-between gap-gutter-xs border-b border-outline-light py-gutter-sm font-body text-body-sm last:border-0">
            <span className="min-w-0 break-words">{text(entry)}</span>
            <time dateTime={entry.at.toISOString()} className="font-mono text-mono-sm text-muted-light">{moment(locale, entry.at)}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
