"use client";

import { Banknote, BadgeCheck, Building2, Download, Mail, PartyPopper, ScanLine, Ticket, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money, useCommerce } from "@/features/commercial/admin/data";
import { CategoryDonut, StatusBars } from "@/features/event-management/admin/overview-charts";
import { Badge, fill, Notice } from "@/features/event-management/components/ui";
import { toCsv } from "@/features/identity/admin/data";
import { Thumbnail } from "@/features/invitation-templates/thumbnail";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { Bars, RevenueChart } from "./charts";
import { activity, buckets, figures, inRange, loadDashboard, paidPayments, paymentDate, rangeOf, ranking, shifter, todos, type Entry, type Figure, type PeriodKey } from "./data";

const PERIODS: PeriodKey[] = ["today", "7", "30", "365", "custom"];
const card = `${surface} flex min-w-0 flex-col gap-gutter-md p-gutter-md sm:p-gutter-lg`;
const heading = "font-display text-title-lg";

/** Vue générale de l'activité (maquette « Super Admin Dashboard »). */
export function AdminDashboardScreen({ lang, name }: { lang: Locale; name: string }) {
  const texts = adminTexts(lang);
  const t = texts.dashboard;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const { data, failed, reload } = useCommerce(loadDashboard);
  const [period, setPeriod] = useState<PeriodKey>("30");
  const [custom, setCustom] = useState({ from: "", to: "" });
  const [mode, setMode] = useState<"week" | "month">("week");
  const [all, setAll] = useState(false);
  const [notice, setNotice] = useState("");

  const title = (
    <div>
      <h1 className="font-display text-headline-lg">{name ? fill(t.hello, { name }) : t.helloAnonymous}</h1>
      <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
    </div>
  );
  if (!data) {
    return (
      <>
        {title}
        {failed ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span className="font-body text-body-sm">{t.loadError}</span>
            <button type="button" onClick={() => void reload()} className={`${ghostButton} ${medium}`}>{t.retry}</button>
          </div>
        ) : <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>}
      </>
    );
  }

  // Dates personnalisées incomplètes : les 30 derniers jours restent affichés.
  const range = rangeOf(period, custom) ?? rangeOf("30", custom)!;
  const invalid = period === "custom" && !rangeOf(period, custom);
  const stats = figures(data, range);
  const number = (value: number) => value.toLocaleString(locale);
  const compact = (value: number) => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
  const amounts = (key: keyof Figure) => Object.entries(stats.revenue).map(([currency, f]) => money(f[key], lang, currency)).join(" + ");
  const trend = (added: number, before: number) => (before ? `${added >= before ? "+" : ""}${Math.round(((added - before) / before) * 100)} %` : "");
  const note = (added: string, percent: string) => fill(percent ? t.noteTrend : t.note, { n: added, p: percent });
  const kpi = (label: string, icon: typeof Users, f: Figure) => ({ label, icon, value: number(f.total), note: note(number(f.added), trend(f.added, f.before)) });
  const revenue = Object.values(stats.revenue);
  const kpis = [
    kpi(t.kpi.users, Users, stats.users),
    kpi(t.kpi.organisers, Building2, stats.organisers),
    kpi(t.kpi.events, PartyPopper, stats.events),
    kpi(t.kpi.invitations, Mail, stats.invitations),
    kpi(t.kpi.tickets, Ticket, stats.tickets),
    kpi(t.kpi.payments, BadgeCheck, stats.payments),
    { label: t.kpi.revenue, icon: Banknote, value: amounts("total"), note: note(amounts("added"), revenue.length === 1 ? trend(revenue[0].added, revenue[0].before) : "") },
    kpi(t.kpi.entries, ScanLine, stats.entries),
  ];

  // Courbe des revenus : devise principale seulement, période choisie face à la précédente.
  const currency = Object.keys(stats.revenue)[0];
  const paid = paidPayments(data).filter((p) => (p.devise || "XAF") === currency);
  const slices = buckets(range);
  const shift = shifter(range);
  const days = (range.to.getTime() - range.from.getTime()) / 86_400_000;
  const sliceLabel = (date: Date) => days <= 1 ? date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : date.toLocaleDateString(locale, days <= 62 ? { day: "numeric", month: "short" } : { month: "short" });
  const total = (test: (date: Date) => boolean) => paid.reduce((sum, p) => (test(paymentDate(p)) ? sum + Number(p.montant) : sum), 0);
  const points = slices.map((slice) => ({
    label: sliceLabel(slice.from),
    current: total((date) => inRange(date, slice)),
    previous: total((date) => inRange(date, { from: shift(slice.from), to: shift(slice.to) })),
  }));

  // Événements créés : semaine en cours (lundi → dimanche) ou six derniers mois.
  const now = data.loadedAt;
  const createdIn = (from: Date, to: Date) => data.events.filter((e) => inRange(new Date(e.created_at), { from, to })).length;
  const bars = Array.from({ length: mode === "week" ? 7 : 6 }, (_, i) => {
    if (mode === "month") {
      const from = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return { label: from.toLocaleDateString(locale, { month: "short" }), value: createdIn(from, new Date(from.getFullYear(), from.getMonth() + 1, 1)) };
    }
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + i);
    return { label: from.toLocaleDateString(locale, { weekday: "short" }), value: createdIn(from, new Date(from.getFullYear(), from.getMonth(), from.getDate() + 1)) };
  });

  const share = (value: number, of: number) => (of ? Math.round((value / of) * 100) : 0);
  const types = ranking(data.events.map((e) => e.type_evenement));
  const typeName = (type: string) => texts.sheet.eventTypes[type as keyof typeof texts.sheet.eventTypes] ?? type;
  const main = types.slice(0, 5);
  const rest = types.slice(5).reduce((sum, [, n]) => sum + n, 0);
  const categories = [...main.map(([type, n]) => ({ label: typeName(type), value: n })), ...(rest ? [{ label: t.others, value: rest }] : [])]
    .map((part) => ({ ...part, text: `${share(part.value, data.events.length)} %` }));

  const soldOrders = data.orders.filter((o) => o.statut === "PAYEE" && o.pack);
  const packs = ranking(soldOrders.map((o) => o.pack!.nom)).slice(0, 4).map(([label, n], i) => ({
    label: `${i + 1}. ${label}`, percent: share(n, soldOrders.length), text: `${share(n, soldOrders.length)} %`, color: ["bg-primary", "bg-secondary", "bg-accent", "bg-lavender"][i],
  }));

  const used = data.invitations.filter((i) => i.statut !== "ANNULEE" && i.modele_id);
  const models = new Map(data.models.map((m) => [m.id, m]));
  // Popularité : nombre d'événements différents qui utilisent le modèle.
  const templates = ranking([...new Set(used.map((i) => `${i.modele_id}:${i.evenement_id}`))].map((key) => Number(key.split(":")[0])))
    .flatMap(([id, events]) => (models.has(id) ? [{ model: models.get(id)!, events }] : []))
    .slice(0, 3);
  const eventsWithModel = new Set(used.map((i) => i.evenement_id)).size;

  const entries = activity(data);
  const statusName = (status: string) => t.statuses[status as keyof typeof t.statuses] ?? status;
  const moment = (date: Date) => date.toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const tone = (status: string) => (status === "ANNULEE" || status === "cancelled" || status === "SUSPENDU" || status === "REFUSEE" ? "error" as const : "soft" as const);

  const table = (list: Entry[]) => (
    <table className="w-full border-collapse text-left">
      <thead className="max-md:sr-only">
        <tr className="border-b border-outline-light font-label text-label-sm tracking-wider text-muted-light uppercase">
          {[t.columns.user, t.columns.action, t.columns.resource, t.columns.date, t.columns.status].map((column) => <th key={column} scope="col" className="py-gutter-xs pr-gutter-sm font-semibold">{column}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-outline-light font-body text-body-sm">
        {list.map((entry, i) => (
          <tr key={i} className="max-md:flex max-md:flex-col max-md:py-gutter-sm">
            <td className="font-semibold md:py-gutter-sm md:pr-gutter-sm">{entry.who}</td>
            <td className="md:py-gutter-sm md:pr-gutter-sm">{t.actions[entry.kind]}</td>
            <td className="break-words text-muted-light md:py-gutter-sm md:pr-gutter-sm">{entry.resource}</td>
            <td className="text-muted-light tabular-nums md:py-gutter-sm md:pr-gutter-sm"><time dateTime={entry.at.toISOString()}>{moment(entry.at)}</time></td>
            <td className="md:py-gutter-sm">{entry.status && <Badge tone={tone(entry.status)}>{statusName(entry.status)}</Badge>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  function download() {
    const day = (date: Date) => date.toLocaleDateString(locale);
    const rows = [
      [t.report.title, `${day(range.from)} - ${day(new Date(range.to.getTime() - 1))}`],
      [t.report.indicator, t.report.total, t.report.period],
      ...kpis.map((k) => [k.label, k.value, k.note]),
      [],
      [t.columns.user, t.columns.action, t.columns.resource, t.columns.date, t.columns.status],
      ...entries.filter((e) => inRange(e.at, range)).map((e) => [e.who, t.actions[e.kind], e.resource, e.at.toLocaleString(locale), e.status ? statusName(e.status) : ""]),
    ];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    link.download = `velora-${t.report.fileName}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice(t.report.done);
  }

  const toggle = (active: boolean) => `cursor-pointer rounded-sm px-gutter-sm py-1 font-label text-label-md ${active ? "bg-primary text-pure-white" : "text-muted-light hover:text-primary"}`;
  const empty = <p className="font-body text-body-sm text-muted-light">{t.empty}</p>;
  const pending = todos(data, now);

  return (
    <>
      <header className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        {title}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div role="group" aria-label={t.period} className="flex flex-wrap gap-1 rounded-base border border-outline-light bg-pure-white p-1">
            {PERIODS.map((key) => <button key={key} type="button" aria-pressed={period === key} onClick={() => setPeriod(key)} className={toggle(period === key)}>{t.periods[key]}</button>)}
          </div>
          <button type="button" onClick={download} className={`${primaryButton} ${medium}`}><Download size={15} aria-hidden="true" /> {t.report.action}</button>
        </div>
      </header>
      {period === "custom" && (
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {(["from", "to"] as const).map((key) => (
            <label key={key} className="flex items-center gap-gutter-xs font-label text-label-md">
              {t[key]}
              <input type="date" value={custom[key]} onChange={(e) => setCustom((c) => ({ ...c, [key]: e.target.value }))} className={`${field} w-auto`} />
            </label>
          ))}
          {invalid && <p role="status" className="font-body text-body-sm text-muted-light">{t.customHint}</p>}
        </div>
      )}
      {notice && <Notice message={notice} closeLabel={t.close} onClose={() => setNotice("")} />}

      <ul aria-label={t.stats} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => <KpiCard key={item.label} {...item} />)}
      </ul>

      <div className="grid gap-gutter-lg xl:grid-cols-12">
        <article aria-label={t.revenue} className={`${card} xl:col-span-7`}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className={heading}>{t.revenue}</h2>
              <p className="font-body text-body-sm text-muted-light">{fill(t.revenueHint, { currency })}</p>
            </div>
            <div aria-hidden="true" className="flex gap-gutter-md font-label text-label-sm">
              <span className="flex items-center gap-1.5"><span className="h-1.5 w-3 rounded-full bg-primary" />{t.current}</span>
              <span className="flex items-center gap-1.5 text-muted-light"><span className="h-1.5 w-3 rounded-full bg-lavender" />{t.previous}</span>
            </div>
          </div>
          <RevenueChart points={points} format={(v) => money(v, lang, currency)} compact={compact} currentLabel={t.current} previousLabel={t.previous} />
        </article>

        <article aria-label={t.activity} className={`${card} xl:col-span-5`}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className={heading}>{t.activity}</h2>
              <p className="font-body text-body-sm text-muted-light">{mode === "week" ? t.weekHint : t.monthHint}</p>
            </div>
            <div className="flex gap-1 rounded-sm border border-outline-light p-0.5">
              {(["week", "month"] as const).map((key) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={toggle(mode === key)}>{t[key]}</button>)}
            </div>
          </div>
          <Bars bars={bars} />
        </article>
      </div>

      <div className="grid gap-gutter-lg lg:grid-cols-3">
        <CategoryDonut label={t.categories} total={data.events.length} parts={categories} empty={t.empty} />
        {packs.length ? <StatusBars label={t.packs} parts={packs} /> : <article aria-label={t.packs} className={card}><h2 className={heading}>{t.packs}</h2>{empty}</article>}
        <article aria-label={t.templates} className={card}>
          <h2 className={heading}>{t.templates}</h2>
          {templates.length === 0 ? empty : (
            <ul className="flex flex-col gap-gutter-sm">
              {templates.map(({ model, events }) => (
                <li key={model.id} className="flex items-center gap-gutter-sm rounded-base border border-outline-light p-gutter-xs">
                  <span aria-hidden="true" className="h-12 w-14 shrink-0 overflow-hidden rounded-sm [&_svg]:h-full [&>span]:h-full">
                    <Thumbnail config={model.configuration} imported={model.version_publiee ?? model.derniere_version} />
                  </span>
                  <span className="min-w-0 flex-1 font-body text-body-sm">
                    <span className="block truncate font-semibold">{model.nom}</span>
                    <span className="block text-muted-light">{fill(t.usedBy, { n: events })}</span>
                  </span>
                  <Badge>{share(events, eventsWithModel)} %</Badge>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <div className="grid items-start gap-gutter-lg xl:grid-cols-12">
        <article aria-label={t.recent} className={`${card} xl:col-span-8`}>
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className={heading}>{t.recent}</h2>
            <button type="button" onClick={() => setAll(true)} className="cursor-pointer font-label text-label-md text-primary hover:underline">{t.viewAll}</button>
          </div>
          {entries.length ? table(entries.slice(0, 6)) : empty}
        </article>

        <div className="flex min-w-0 flex-col gap-gutter-lg xl:col-span-4">
          <article aria-label={t.todo} className={card}>
            <h2 className={heading}>{t.todo}</h2>
            {pending.length === 0 ? <p className="font-body text-body-sm text-muted-light">{t.nothing}</p> : (
              <ul className="flex flex-col gap-gutter-sm">
                {pending.map((todo) => (
                  <li key={todo.key} className="flex items-center justify-between gap-gutter-sm rounded-base border border-outline-light p-gutter-sm">
                    <div className="min-w-0">
                      <p className="font-body text-body-sm font-semibold">{fill(t.todos[todo.key], { n: todo.count })}</p>
                      <span className={`font-label text-label-sm ${todo.priority === "high" ? "text-error" : todo.priority === "medium" ? "text-primary" : "text-muted-light"}`}>{t.priority[todo.priority]}</span>
                    </div>
                    {todo.path && <Link href={`/${lang}${todo.path}`} aria-label={`${t.open} : ${fill(t.todos[todo.key], { n: todo.count })}`} className={`${todo.priority === "high" ? primaryButton : ghostButton} ${small} shrink-0`}>{t.open}</Link>}
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article aria-label={t.system.title} className={card}>
            <h2 className={heading}>{t.system.title}</h2>
            <ul className="divide-y divide-outline-light font-body text-body-sm">
              {([[t.system.api, t.system.ok, "bg-success"], [t.system.database, t.system.ok, "bg-success"], [t.system.payments, t.system.manual, "bg-accent"], [t.system.notifications, t.system.none, "bg-lavender"]] as const).map(([label, value, color]) => (
                <li key={label} className="flex items-center justify-between gap-gutter-sm py-2">
                  <span>{label}</span>
                  <span className="flex items-center gap-1.5 text-right font-label text-label-sm"><span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${color}`} />{value}</span>
                </li>
              ))}
            </ul>
            <p className="font-label text-label-sm text-muted-light">{fill(t.system.checked, { time: now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) })}</p>
          </article>
        </div>
      </div>

      {all && (
        <AdminModal wide title={t.recent} subtitle={t.recentHint} closeLabel={t.close} onClose={() => setAll(false)}>
          <div className="mt-gutter-sm">{table(entries.slice(0, 100))}</div>
        </AdminModal>
      )}
    </>
  );
}
