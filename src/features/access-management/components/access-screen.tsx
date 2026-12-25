"use client";

import { IdCard, RefreshCw, ScanQrCode, Search, Shield, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { assignmentName, assignmentUserId, describeScans } from "@/features/agent-services/components/activity";
import {
  Badge, card, fill, input, Kpi, KpiRow, LoadState, outlineButton, panel, SectionTitle, smallButton,
} from "@/features/event-management/components/ui";
import { guestRows } from "@/features/event-management/tickets";
import { useEventData } from "@/features/event-management/use-event-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

export function AccessScreen({ id, lang, t, userName }: Props) {
  const s = t.screens.access;
  const a = t.screens.agents;
  const c = t.screens.common;
  const state = useEventData(id, lang);
  const data = state.data;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const { refreshEntries } = state;

  const [query, setQuery] = useState("");
  const [result, setResult] = useState("");
  const [page, setPage] = useState(1);

  // Suivi en direct tant que l'onglet est visible.
  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden) void refreshEntries(); }, 30_000);
    return () => window.clearInterval(timer);
  }, [refreshEntries]);

  const log = data ? describeScans(data, { unknown: a.unknown, unattributed: a.unattributed }) : [];
  const places = new Map((data ? guestRows(data) : []).filter((r) => r.ticket).map((r) => [r.ticket!.id, r.places]));
  const tickets = (data?.tickets ?? []).filter((ticket) => ticket.statut === "VALIDE" || ticket.statut === "UTILISE");
  const entered = tickets.filter((ticket) => ticket.statut === "UTILISE");
  const present = entered.reduce((sum, ticket) => sum + (places.get(ticket.id) ?? 1), 0);
  const rate = tickets.length ? (entered.length / tickets.length) * 100 : 0;
  const duplicates = log.filter((e) => e.scan.resultat === "DEJA_UTILISE").length;

  const perHour = new Map<number, number>();
  for (const entry of log) {
    if (entry.scan.resultat !== "ACCEPTE") continue;
    const date = new Date(entry.scan.date_heure_scan);
    date.setMinutes(0, 0, 0);
    perHour.set(date.getTime(), (perHour.get(date.getTime()) ?? 0) + 1);
  }
  const hours = [...perHour].sort((x, y) => x[0] - y[0]).slice(-8);
  const peak = Math.max(1, ...hours.map(([, n]) => n));
  const days = new Set(hours.map(([at]) => new Date(at).toDateString())).size;
  const hourLabel = (at: number) => {
    const start = new Date(at);
    const range = `${start.getHours()}h-${(start.getHours() + 1) % 24}h`;
    return days > 1 ? `${start.toLocaleDateString(locale, { day: "2-digit", month: "2-digit" })} ${range}` : range;
  };

  const needle = query.trim().toLowerCase();
  const entries = log.filter((e) =>
    (!result || (result === "ok" ? e.scan.resultat === "ACCEPTE" : e.scan.resultat !== "ACCEPTE"))
    && (!needle || `${e.guest ?? ""} ${e.code} ${e.agent}`.toLowerCase().includes(needle)));
  const pages = Math.max(1, Math.ceil(entries.length / 15));
  const current = Math.min(page, pages);
  const visible = entries.slice((current - 1) * 15, current * 15);
  const dateTime = (value: string) => new Date(value).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  const resultBadge = (value: string) => (
    <Badge tone={value === "ACCEPTE" ? "solid" : "error"}>{a.results[value as keyof typeof a.results] ?? value}</Badge>
  );
  const people = (ticketId?: number) => (ticketId ? (places.get(ticketId) ?? 1) : "—");

  const actions = data && (
    <>
      <span className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-lavender px-4 py-2 font-label text-label-sm text-primary-purple">
        <span className="h-2 w-2 rounded-full bg-vibrant-purple" aria-hidden="true" /> {s.auto}
      </span>
      <button type="button" onClick={() => void refreshEntries()} className={outlineButton}><RefreshCw size={18} aria-hidden="true" /> {s.refresh}</button>
      <Link href={eventPath(lang, id, "agents")} className={outlineButton}><IdCard size={18} aria-hidden="true" /> {s.manage}</Link>
    </>
  );

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="access" title={s.title} subtitle={s.subtitle} actions={actions}>
      <LoadState state={state} t={t} />

      {data && (
        <>
          <KpiRow label={s.kpiLabel}>
            <Kpi label={s.validated} icon={<ScanQrCode size={20} aria-hidden="true" />} value={entered.length} note={fill(s.onTickets, { n: tickets.length })} />
            <Kpi label={s.present} icon={<Users size={20} aria-hidden="true" />} value={present} note={s.presentNote} />
            <Kpi label={s.rate} icon={<TrendingUp size={20} aria-hidden="true" />} value={`${rate.toLocaleString(locale, { maximumFractionDigits: 1 })} %`} note={fill(s.rateNote, { n: tickets.length - entered.length })} />
            <Kpi dark label={s.blocked} icon={<Shield size={20} aria-hidden="true" />} value={duplicates} note={s.blockedNote} />
          </KpiRow>

          <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <article className={card}>
              <SectionTitle title={s.hourly} hint={s.hourlyHint} />
              {hours.length === 0 ? (
                <p className="font-body text-body-sm text-muted-light">{s.noEntries}</p>
              ) : (
                <ul className="flex flex-col gap-gutter-sm">
                  {hours.map(([at, n]) => (
                    <li key={at} className="flex items-center gap-gutter-sm">
                      <span className="shrink-0 font-mono text-mono-sm whitespace-nowrap text-muted-light">{hourLabel(at)}</span>
                      <span className="h-4 flex-1 overflow-hidden rounded-full bg-surface-lavender">
                        <span className="block h-full rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple" style={{ width: `${(n / peak) * 100}%` }} />
                      </span>
                      <span className="w-10 text-right font-label text-label-sm tabular-nums">{n}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className={card}>
              <div className="flex items-center justify-between gap-gutter-sm">
                <SectionTitle title={s.staff} hint={s.staffHint} />
                <Link href={eventPath(lang, id, "agents")} className="shrink-0 font-label text-label-sm text-vibrant-purple">{s.seeTeam}</Link>
              </div>
              {data.assignments.length === 0 ? (
                <p className="font-body text-body-sm text-muted-light">{a.noTeam}</p>
              ) : (
                <ul className="flex flex-col divide-y divide-outline-light">
                  {data.assignments.map((assignment) => (
                    <li key={assignment.id} className="flex items-center justify-between gap-gutter-sm py-2.5">
                      <span className="min-w-0">
                        <span className="block font-title text-title-md break-words">{assignmentName(assignment, a.unknown)}</span>
                        <span className="font-body text-body-sm text-muted-light">{a.status[assignment.statut as keyof typeof a.status] ?? assignment.statut}</span>
                      </span>
                      <Badge>{fill(s.validations, { n: log.filter((e) => e.userId !== null && e.userId === assignmentUserId(assignment) && e.scan.resultat === "ACCEPTE").length })}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>

          <section className={panel}>
            <div className="flex flex-col gap-gutter-md border-b border-outline-light p-gutter-md sm:p-gutter-lg">
              <SectionTitle title={s.history} hint={s.historyHint} />
              <div className="flex flex-col gap-gutter-sm sm:flex-row">
                <label className="relative flex-1">
                  <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light" aria-hidden="true" />
                  <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder={s.search} aria-label={c.search} className={`${input} pl-10!`} />
                </label>
                <select value={result} onChange={(e) => { setResult(e.target.value); setPage(1); }} aria-label={s.resultFilter} className={`${input} sm:w-auto!`}>
                  <option value="">{s.allResults}</option>
                  <option value="ok">{a.results.ACCEPTE}</option>
                  <option value="ko">{a.results.INVALIDE}</option>
                </select>
              </div>
            </div>
            {visible.length === 0 ? (
              <p className="p-gutter-xl text-center font-body text-body-md text-muted-light">{a.logEmpty}</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-light-lavender/50 font-label text-label-sm text-muted-light">
                        {[s.cols.guest, s.cols.code, s.cols.people, s.cols.agent, s.cols.time, s.cols.status].map((label) => <th key={label} className="px-gutter-md py-3 first:pl-gutter-lg">{label}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {visible.map((entry) => (
                        <tr key={entry.scan.id}>
                          <td className="py-3 pr-gutter-md pl-gutter-lg font-title text-title-md">{entry.guest ?? fill(s.ticket, { code: entry.code })}</td>
                          <td className="px-gutter-md py-3 font-mono text-mono-sm whitespace-nowrap text-primary-purple">{entry.code}</td>
                          <td className="px-gutter-md py-3 tabular-nums">{people(entry.ticket?.id)}</td>
                          <td className="px-gutter-md py-3 text-muted-light">{entry.agent}</td>
                          <td className="px-gutter-md py-3 whitespace-nowrap text-muted-light">{dateTime(entry.scan.date_heure_scan)}</td>
                          <td className="px-gutter-md py-3">{resultBadge(entry.scan.resultat)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-outline-light xl:hidden">
                  {visible.map((entry) => (
                    <li key={entry.scan.id} className="flex flex-col gap-gutter-xs p-gutter-md">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md break-words">{entry.guest ?? fill(s.ticket, { code: entry.code })}</span>
                        {resultBadge(entry.scan.resultat)}
                      </div>
                      <span className="font-mono text-mono-sm text-primary-purple">{entry.code}</span>
                      <span className="font-body text-body-sm text-muted-light">{entry.agent} • {dateTime(entry.scan.date_heure_scan)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {pages > 1 && (
              <div className="flex items-center justify-end gap-gutter-sm border-t border-outline-light px-gutter-lg py-gutter-md">
                <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className={smallButton}>{c.previous}</button>
                <span className="font-label text-label-sm tabular-nums">{current} / {pages}</span>
                <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className={smallButton}>{c.next}</button>
              </div>
            )}
          </section>
        </>
      )}
    </EventShell>
  );
}
