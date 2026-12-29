"use client";

import { Ban, Eye, Mail, Send, Ticket, UserCheck, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { fill } from "@/features/event-management/components/ui";
import { AdminModal, field, ghostButton, KpiCard, medium } from "@/features/invitation-templates/admin/ui";
import { QrZoom } from "@/features/invitation-templates/qr-zoom";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { EvolutionChart, RsvpDonut } from "./charts";
import { byPeriod, loadRows, monthly, summarize, type Row } from "./data";
import { DistributionTable, RegistryTable } from "./tables";

const PERIODS = [30, 90, 365, 0] as const;

export function InvitationsOverview({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).invitations;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [days, setDays] = useState<number>(30);
  const [now, setNow] = useState(0);
  const [detail, setDetail] = useState<Row | null>(null);
  const [qr, setQr] = useState<Row | null>(null);

  const load = useCallback(
    () => loadRows().then((items) => { setRows(items); setNow(Date.now()); setFailed(false); }, () => setFailed(true)),
    [],
  );
  useEffect(() => { void load(); }, [load]);

  if (failed) {
    return (
      <div className="flex flex-col items-start gap-gutter-sm">
        <p role="alert" className="font-body text-body-sm text-error">{t.loadError}</p>
        <button type="button" onClick={() => { setFailed(false); void load(); }} className={`${ghostButton} ${medium}`}>{t.retry}</button>
      </div>
    );
  }
  if (!rows) return <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>;

  const number = (value: number) => value.toLocaleString(locale);
  const percent = (value: number) => `${value.toLocaleString(locale, { maximumFractionDigits: 1 })} %`;
  const format = {
    day: (value: Date | null) => value?.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) ?? "—",
    time: (value: Date | null) => value?.toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) ?? "—",
  };
  const channelName = (row: Row) => (row.channel ? (t.channels[row.channel as keyof typeof t.channels] ?? row.channel) : "—");

  const period = byPeriod(rows, days, now);
  const current = summarize(period.current);
  const previous = period.previous ? summarize(period.previous) : null;
  /** Écart avec la période précédente ; rien à comparer sans données antérieures. */
  const change = (key: "generated" | "sent" | "active" | "cancelled") => {
    if (!previous || !previous[key]) return "";
    const value = ((current[key] - previous[key]) / previous[key]) * 100;
    return `${value >= 0 ? "+" : ""}${percent(value)} ${t.versus}`;
  };
  const note = (...parts: string[]) => parts.filter(Boolean).join(" · ");
  const points = current.rate !== null && previous?.rate != null ? current.rate - previous.rate : null;

  const cards: { label: string; value: string; note: string; icon: LucideIcon; tone?: string }[] = [
    { label: t.kpi.generated, value: number(current.generated), note: change("generated"), icon: Mail },
    { label: t.kpi.sent, value: number(current.sent), note: note(change("sent"), current.generated ? fill(t.kpi.ofGenerated, { p: percent((current.sent / current.generated) * 100) }) : ""), icon: Send },
    { label: t.kpi.viewed, value: "—", note: t.untracked, icon: Eye },
    { label: t.kpi.active, value: number(current.active), note: note(change("active"), t.kpi.validQr), icon: Ticket, tone: "bg-success/15 text-on-success" },
    { label: t.kpi.cancelled, value: number(current.cancelled), note: change("cancelled"), icon: Ban, tone: "bg-error/10 text-error" },
    { label: t.kpi.rate, value: current.rate === null ? "—" : percent(current.rate), note: points === null ? "" : `${points >= 0 ? "+" : ""}${points.toLocaleString(locale, { maximumFractionDigits: 1 })} pts ${t.versus}`, icon: UserCheck },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg">{t.title}</h1>
          <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
        </div>
        <select aria-label={t.period} value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${field} sm:w-auto!`}>
          {PERIODS.map((value) => <option key={value} value={value}>{value ? fill(t.lastDays, { n: value }) : t.allTime}</option>)}
        </select>
      </div>

      <ul className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => <KpiCard key={card.label} {...card} />)}
      </ul>

      <div className="grid gap-gutter-md lg:grid-cols-12">
        <EvolutionChart t={t} months={monthly(rows, locale, new Date(now))} />
        <RsvpDonut t={t} summary={current} percent={percent} />
      </div>

      <RegistryTable t={t} rows={period.current} format={format} onView={setDetail} onQr={setQr} />
      <DistributionTable t={t} rows={period.current} format={format} channelName={channelName} />

      {detail && (
        <AdminModal title={detail.guest || t.anonymous} subtitle={detail.reference} closeLabel={t.close} onClose={() => setDetail(null)}>
          <dl className="mt-gutter-md grid gap-gutter-sm font-body text-body-sm sm:grid-cols-2">
            {[
              [t.columns.event, detail.event], [t.columns.organiser, detail.organisation],
              [t.columns.type, `${detail.type} · ${detail.nominative ? t.nominative : t.notNominative}`], [t.columns.created, format.time(detail.created)],
              [t.columns.sentAt, format.time(detail.sent)], [t.columns.channel, channelName(detail)],
              [t.columns.answer, t.answers[detail.answer]], [t.columns.answeredAt, format.time(detail.answered)],
              [t.columns.ticket, t.tickets[detail.ticket]], [t.columns.viewedAt, t.untracked],
            ].map(([label, value]) => (
              <div key={label} className="rounded-sm border border-outline-light px-3 py-2">
                <dt className="font-label text-label-sm text-muted-light">{label}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </AdminModal>
      )}
      {qr?.code && <QrZoom code={qr.code} reference={qr.reference} label={fill(t.showQr, { ref: qr.reference })} closeLabel={t.close} onClose={() => setQr(null)} />}
    </>
  );
}
