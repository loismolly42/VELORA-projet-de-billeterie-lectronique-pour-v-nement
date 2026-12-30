"use client";

import { ArrowRight, Clock, IdCard, ScanQrCode, Search, ShieldCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { gradientButton, initialsOf } from "@/components/organizer/shell-frame";
import { cancelAgentRequest, createAgentRequest } from "@/features/event-management/api";
import {
  Badge, card, fill, Field, input, Kpi, KpiRow, LoadState, Modal, Notice, outlineButton, panel, SectionTitle, smallButton,
} from "@/features/event-management/components/ui";
import { parseEventDate } from "@/features/event-management/dates";
import type { Assignment, Evenement } from "@/features/event-management/types";
import { useEventData } from "@/features/event-management/use-event-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { assignmentName, assignmentUserId, describeScans } from "./activity";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

function RequestDialog({ t, event, onClose, onDone }: { t: Dictionary["organizer"]; event: Evenement; onClose: () => void; onDone: () => void }) {
  const s = t.screens.agents;
  const f = s.form;
  const c = t.screens.common;
  const [count, setCount] = useState(2);
  const [start, setStart] = useState(event.date_debut.slice(0, 16));
  const [end, setEnd] = useState(event.date_fin?.slice(0, 16) ?? "");
  const [place, setPlace] = useState(event.lieu);
  const [need, setNeed] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!start || !end || end <= start) return setError(f.endError);
    setBusy(true);
    try {
      await createAgentRequest({
        evenement_id: event.id,
        nombre_agents: count,
        date_debut: start,
        date_fin: end,
        lieu_mission: place.trim(),
        description_besoin: need.trim() || undefined,
      });
      onDone();
    } catch (cause) {
      setError(Object.values(parseApiError(cause).fieldErrors)[0]?.[0] ?? c.error);
      setBusy(false);
    }
  }

  return (
    <Modal title={s.request} closeLabel={c.close} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-gutter-md">
        {error && <p role="alert" className="rounded-base border border-error/40 bg-error/10 px-gutter-md py-2 font-body text-body-sm text-error">{error}</p>}
        <Field label={f.count}><input type="number" required min={1} value={count} onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))} className={input} /></Field>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <Field label={f.start}><input type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} className={input} /></Field>
          <Field label={f.end}><input type="datetime-local" required value={end} onChange={(e) => setEnd(e.target.value)} className={input} /></Field>
        </div>
        <Field label={f.place}><input required maxLength={255} value={place} onChange={(e) => setPlace(e.target.value)} className={input} /></Field>
        <Field label={f.need}><textarea rows={3} value={need} onChange={(e) => setNeed(e.target.value)} className={input} /></Field>
        <div className="flex justify-end gap-gutter-sm">
          <button type="button" onClick={onClose} className={smallButton}>{c.cancel}</button>
          <button type="submit" disabled={busy} className={gradientButton}>{busy ? c.saving : f.send}</button>
        </div>
      </form>
    </Modal>
  );
}

export function AgentsScreen({ id, lang, t, userName }: Props) {
  const s = t.screens.agents;
  const c = t.screens.common;
  const state = useEventData(id, lang);
  const data = state.data;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const [requesting, setRequesting] = useState(false);
  const [detail, setDetail] = useState<Assignment | null>(null);
  const [query, setQuery] = useState("");
  const [agent, setAgent] = useState("");
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const [cancelling, setCancelling] = useState<number | null>(null);

  const log = data ? describeScans(data, { unknown: s.unknown, unattributed: s.unattributed }) : [];
  const count = (result: string) => log.filter((entry) => entry.scan.resultat === result).length;
  const time = (value: string) => new Date(value).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const dateTime = (value: string) => new Date(value).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
  const statusLabel = (value: string) => s.status[value as keyof typeof s.status] ?? value;
  const needle = query.trim().toLowerCase();
  const entries = log.filter((e) =>
    (!agent || String(e.userId) === agent)
    && (!needle || `${e.agent} ${e.guest ?? ""} ${e.code}`.toLowerCase().includes(needle)));

  async function cancel(requestId: number) {
    setCancelling(requestId);
    try {
      await cancelAgentRequest(requestId);
      await state.reload();
      setNotice({ message: s.cancelled });
    } catch {
      setNotice({ message: c.error, error: true });
    }
    setCancelling(null);
  }

  const resultBadge = (value: string) => (
    <Badge tone={value === "ACCEPTE" ? "solid" : "error"}>{s.results[value as keyof typeof s.results] ?? value}</Badge>
  );

  const actions = data && (
    <>
      <Link href={eventPath(lang, id, "access")} className={outlineButton}><ScanQrCode size={18} aria-hidden="true" /> {s.live}</Link>
      <button type="button" onClick={() => setRequesting(true)} className={gradientButton}><UserPlus size={18} aria-hidden="true" /> {s.request}</button>
    </>
  );

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="agents" title={s.title} subtitle={s.subtitle} actions={actions}>
      {notice && <Notice {...notice} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />

      {data && (
        <>
          <KpiRow label={s.kpiLabel}>
            <Kpi label={s.assigned} icon={<IdCard size={20} aria-hidden="true" />} value={data.activeAgents} note={data.rights.agents_autorises ? fill(t.screens.rights.agents, { used: data.rights.agents_utilises, total: data.rights.agents_autorises }) : t.screens.rights.agentsNone} />
            <Kpi label={s.pending} icon={<ShieldCheck size={20} aria-hidden="true" />} value={data.assignments.filter((a) => a.statut === "EN_ATTENTE").length} note={fill(s.pendingNote, { n: data.agentRequests.filter((r) => r.statut === "EN_ATTENTE").length })} />
            <Kpi label={s.validated} icon={<ScanQrCode size={20} aria-hidden="true" />} value={count("ACCEPTE")} note={fill(s.validatedNote, { duplicates: count("DEJA_UTILISE"), refused: count("INVALIDE") + count("EXPIRE") })} />
            <Kpi dark label={s.lastActivity} icon={<Clock size={20} aria-hidden="true" />} value={log[0] ? time(log[0].scan.date_heure_scan) : "—"} note={log[0] ? log[0].agent : s.noActivity} />
          </KpiRow>

          <section aria-label={s.team} className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
            {data.assignments.length === 0 && <p className={`${card} font-body text-body-md text-muted-light md:col-span-2 xl:col-span-3`}>{s.noTeam}</p>}
            {data.assignments.map((assignment) => {
              const name = assignmentName(assignment, s.unknown);
              const mine = log.filter((e) => e.userId !== null && e.userId === assignmentUserId(assignment));
              const person = assignment.utilisateur ?? assignment.agent?.user;
              return (
                <article key={assignment.id} className={card}>
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex min-w-0 items-center gap-gutter-sm">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-md text-pure-white">{initialsOf(name)}</span>
                      <span className="min-w-0">
                        <h2 className="font-title text-title-md break-words">{name}</h2>
                        <span className="block font-body text-body-sm break-all text-muted-light">{person?.email}</span>
                      </span>
                    </div>
                    <Badge tone={assignment.statut === "ACTIF" ? "soft" : assignment.statut === "EN_ATTENTE" ? "outline" : "error"}>{statusLabel(assignment.statut)}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-sm border-t border-outline-light pt-gutter-sm">
                    <div>
                      <span className="block font-label text-label-sm text-muted-light">{s.scans}</span>
                      <span className="font-title text-title-lg tabular-nums">{mine.filter((e) => e.scan.resultat === "ACCEPTE").length}</span>
                    </div>
                    <div>
                      <span className="block font-label text-label-sm text-muted-light">{s.lastScan}</span>
                      <span className="font-body text-body-sm text-primary-purple">{mine[0] ? dateTime(mine[0].scan.date_heure_scan) : "—"}</span>
                    </div>
                  </div>
                  <div className="flex gap-gutter-xs">
                    <button type="button" disabled title={t.soon} className={`${smallButton} flex-1`}>{s.edit}</button>
                    <button type="button" onClick={() => setDetail(assignment)} className="cursor-pointer rounded-full bg-surface-lavender px-3.5 py-1.5 font-label text-label-sm text-primary-purple">{s.access}</button>
                  </div>
                </article>
              );
            })}
          </section>

          <section className={card}>
            <SectionTitle title={s.requests} />
            {data.agentRequests.length === 0 ? (
              <p className="font-body text-body-sm text-muted-light">{s.requestsEmpty}</p>
            ) : (
              <ul className="flex flex-col divide-y divide-outline-light">
                {data.agentRequests.map((request) => (
                  <li key={request.id} className="flex flex-wrap items-center justify-between gap-gutter-sm py-3">
                    <span className="min-w-0">
                      <span className="block font-title text-title-md break-words">{fill(s.requestLine, { n: request.nombre_agents, place: request.lieu_mission })}</span>
                      <span className="font-body text-body-sm text-muted-light">
                        {parseEventDate(request.date_debut).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })} → {parseEventDate(request.date_fin).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                    </span>
                    <span className="flex items-center gap-gutter-sm">
                      <Badge>{s.requestStatus[request.statut as keyof typeof s.requestStatus] ?? request.statut}</Badge>
                      {request.statut === "EN_ATTENTE" && (
                        <button type="button" disabled={cancelling === request.id} onClick={() => void cancel(request.id)} className={smallButton}>{s.cancelRequest}</button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={panel}>
            <div className="flex flex-col gap-gutter-md border-b border-outline-light p-gutter-md sm:p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <SectionTitle title={s.log} hint={s.logHint} />
                <Link href={eventPath(lang, id, "access")} className="inline-flex items-center gap-gutter-xs font-label text-label-md text-vibrant-purple">
                  {s.fullLog} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="flex flex-col gap-gutter-sm sm:flex-row">
                <label className="relative flex-1">
                  <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light" aria-hidden="true" />
                  <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={s.logSearch} aria-label={c.search} className={`${input} pl-10!`} />
                </label>
                <select value={agent} onChange={(e) => setAgent(e.target.value)} aria-label={s.agentFilter} className={`${input} sm:w-auto!`}>
                  <option value="">{s.allAgents}</option>
                  {data.assignments.map((a) => <option key={a.id} value={String(assignmentUserId(a))}>{assignmentName(a, s.unknown)}</option>)}
                </select>
              </div>
            </div>
            {entries.length === 0 ? (
              <p className="p-gutter-xl text-center font-body text-body-md text-muted-light">{s.logEmpty}</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-light-lavender/50 font-label text-label-sm text-muted-light">
                        {[s.cols.agent, s.cols.device, s.cols.action, s.cols.result, s.cols.time].map((label) => <th key={label} className="px-gutter-md py-3 first:pl-gutter-lg">{label}</th>)}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {entries.slice(0, 20).map((entry) => (
                        <tr key={entry.scan.id}>
                          <td className="py-3 pr-gutter-md pl-gutter-lg font-title text-title-md">{entry.agent}</td>
                          <td className="px-gutter-md py-3 text-muted-light">{entry.scan.appareil ?? "—"}</td>
                          <td className="px-gutter-md py-3">{fill(s.scanAction, { code: entry.code })}{entry.guest && ` (${entry.guest})`}</td>
                          <td className="px-gutter-md py-3">{resultBadge(entry.scan.resultat)}</td>
                          <td className="px-gutter-md py-3 whitespace-nowrap text-muted-light">{dateTime(entry.scan.date_heure_scan)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-outline-light xl:hidden">
                  {entries.slice(0, 20).map((entry) => (
                    <li key={entry.scan.id} className="flex flex-col gap-gutter-xs p-gutter-md">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md">{entry.agent}</span>
                        {resultBadge(entry.scan.resultat)}
                      </div>
                      <p className="font-body text-body-sm">{fill(s.scanAction, { code: entry.code })}{entry.guest && ` (${entry.guest})`}</p>
                      <span className="font-label text-label-sm text-muted-light">{dateTime(entry.scan.date_heure_scan)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}

      {data && requesting && (
        <RequestDialog t={t} event={data.event} onClose={() => setRequesting(false)} onDone={() => { setRequesting(false); void state.reload().then(() => setNotice({ message: s.form.done })); }} />
      )}
      {detail && (
        <Modal title={assignmentName(detail, s.unknown)} closeLabel={c.close} onClose={() => setDetail(null)}>
          <p className="font-label text-label-sm text-muted-light">{s.accessTitle}</p>
          <dl className="flex flex-col gap-gutter-sm font-body text-body-sm">
            {[
              [s.email, (detail.utilisateur ?? detail.agent?.user)?.email ?? "—"],
              [s.state, statusLabel(detail.statut)],
              [s.since, detail.date_affectation ? new Date(detail.date_affectation).toLocaleDateString(locale, { dateStyle: "long" }) : "—"],
              ...(detail.motif_refus ? [[s.reason, detail.motif_refus]] : []),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-gutter-md">
                <dt className="text-muted-light">{label}</dt>
                <dd className="text-right break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </EventShell>
  );
}
