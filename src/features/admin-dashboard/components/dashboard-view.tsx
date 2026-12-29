"use client";

import { Building2, Download, Mail, PartyPopper, ScanQrCode, Ticket, Users, Wallet, BadgeCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  fetchAccessValidations,
  fetchPackUsage,
  fetchRecentActivity,
  fetchTopTemplates,
  fetchTotalEvents,
  fetchTotalInvitations,
  fetchTotalTickets,
  fetchTotalUsers,
  type ActivityEntry,
  type PackUsage,
  type TemplateUsage,
} from "../api";
import { PERIOD_KEYS, percentChange, resolvePeriod, type PeriodKey, type ResolvedPeriod } from "../period";
import {
  AttentionCard,
  CategoriesCard,
  EventActivityCard,
  KpiCard,
  PacksCard,
  RecentActivityCard,
  RevenueCard,
  SystemStatusCard,
  TemplatesCard,
  type KpiState,
  type Remote,
  type SystemState,
} from "./widgets";

type T = Dictionary["admin"]["dashboard"];

// Un chargement qui renvoie null signifie « donnée non fournie par le backend ».
function useRemote<V>(load: () => Promise<V | null>): Remote<V> {
  const [state, setState] = useState<Remote<V>>({ status: "loading" });
  useEffect(() => {
    let alive = true;
    load().then(
      (value) => alive && setState(value === null ? { status: "unavailable" } : { status: "ready", value }),
      () => alive && setState({ status: "error" }),
    );
    return () => {
      alive = false;
    };
    // Le composant est recréé (key) à chaque changement de période : on charge une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return state;
}

type Snapshot = { rows: [string, string][] };

function toKpi(remote: Remote<number>, lang: Locale): KpiState {
  if (remote.status !== "ready") return remote;
  return { status: "ready", value: new Intl.NumberFormat(lang).format(remote.value) };
}

// Corps du Dashboard : un chargement indépendant par bloc, pour qu'une panne n'en bloque pas d'autres.
function DashboardBody({
  lang,
  t,
  period,
  onSnapshot,
}: {
  lang: Locale;
  t: T;
  period: ResolvedPeriod;
  onSnapshot: (snapshot: Snapshot) => void;
}) {
  const users = useRemote(fetchTotalUsers);
  const events = useRemote(fetchTotalEvents);
  const invitations = useRemote(fetchTotalInvitations);
  const tickets = useRemote(fetchTotalTickets);
  const access = useRemote(() => fetchAccessValidations(period));
  const templates = useRemote<TemplateUsage[]>(() => fetchTopTemplates(3));
  const recent = useRemote<ActivityEntry[]>(() => fetchRecentActivity(6));
  const packs = useRemote<PackUsage[]>(() => fetchPackUsage(4));

  const number = new Intl.NumberFormat(lang);
  const accessKpi: KpiState =
    access.status === "ready"
      ? {
          status: "ready",
          value: number.format(access.value.current),
          trend: percentChange(access.value.current, access.value.previous),
        }
      : access;

  // L'API est considérée disponible dès qu'une requête aboutit ; en panne si toutes ont échoué.
  const remotes = [users, events, invitations, tickets, access, templates, recent, packs];
  const apiState: SystemState = remotes.some((r) => r.status === "ready")
    ? "up"
    : remotes.every((r) => r.status === "error")
      ? "down"
      : "loading";

  const latest = useRef<Snapshot>({ rows: [] });
  useEffect(() => {
    const rows: [string, string][] = [];
    const add = (label: string, remote: Remote<number>) => {
      if (remote.status === "ready") rows.push([label, String(remote.value)]);
    };
    add(t.kpis.totalUsers, users);
    add(t.kpis.totalEvents, events);
    add(t.kpis.invitations, invitations);
    add(t.kpis.tickets, tickets);
    if (access.status === "ready") rows.push([t.kpis.accessValidations, String(access.value.current)]);
    if (packs.status === "ready") {
      packs.value.forEach((row) => rows.push([`${t.packs.title} — ${row.name}`, String(row.orders)]));
    }
    if (templates.status === "ready") {
      templates.value.forEach((row) => rows.push([`${t.templates.title} — ${row.name}`, String(row.usage)]));
    }
    latest.current = { rows };
    onSnapshot(latest.current);
  }, [users, events, invitations, tickets, access, templates, packs, t, onSnapshot]);

  const unavailable: KpiState = { status: "unavailable" };
  // Séries agrégées (revenus, activité, catégories) : pas encore fournies par le backend.
  const unavailableState = { status: "unavailable" } as const;

  return (
    <>
      <section aria-label={t.kpiLabel} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label={t.kpis.totalUsers} icon={Users} state={toKpi(users, lang)} t={t} lang={lang} />
        <KpiCard label={t.kpis.activeOrganizers} icon={Building2} state={unavailable} t={t} lang={lang} />
        <KpiCard label={t.kpis.totalEvents} icon={PartyPopper} state={toKpi(events, lang)} t={t} lang={lang} />
        <KpiCard label={t.kpis.invitations} icon={Mail} state={toKpi(invitations, lang)} t={t} lang={lang} />
        <KpiCard label={t.kpis.tickets} icon={Ticket} state={toKpi(tickets, lang)} t={t} lang={lang} />
        <KpiCard label={t.kpis.confirmedPayments} icon={BadgeCheck} state={unavailable} t={t} lang={lang} />
        <KpiCard label={t.kpis.revenue} icon={Wallet} state={unavailable} t={t} lang={lang} />
        <KpiCard label={t.kpis.accessValidations} icon={ScanQrCode} state={accessKpi} t={t} lang={lang} />
      </section>

      <section className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        <RevenueCard state={unavailableState} t={t} />
        <EventActivityCard state={unavailableState} t={t} />
      </section>

      <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-3">
        <CategoriesCard state={unavailableState} t={t} lang={lang} />
        <PacksCard state={packs} t={t} lang={lang} />
        <TemplatesCard state={templates} t={t} lang={lang} />
      </section>

      <section className="grid grid-cols-1 gap-gutter-lg xl:grid-cols-12">
        <RecentActivityCard state={recent} t={t} lang={lang} />
        <div className="flex flex-col gap-gutter-lg xl:col-span-4">
          <AttentionCard t={t} />
          <SystemStatusCard api={apiState} t={t} />
        </div>
      </section>
    </>
  );
}

function downloadCsv(rows: [string, string][], period: ResolvedPeriod) {
  const escape = (cell: string) => `"${cell.replaceAll('"', '""')}"`;
  const lines = [["indicateur", "valeur", "periode_debut", "periode_fin"], ...rows.map(([k, v]) => [k, v, period.from, period.to])];
  const blob = new Blob(["\uFEFF" + lines.map((line) => line.map(escape).join(";")).join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `velora-rapport-${period.from}_${period.to}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function DashboardView({ lang, t, firstName }: { lang: Locale; t: T; firstName: string | null }) {
  const [periodKey, setPeriodKey] = useState<PeriodKey>("last30");
  const [custom, setCustom] = useState<{ from: string; to: string } | null>(null);
  const [draft, setDraft] = useState({ from: "", to: "" });
  const [toast, setToast] = useState(false);
  const snapshot = useRef<Snapshot>({ rows: [] });

  const period = resolvePeriod(periodKey, custom ?? undefined);
  const bodyKey = `${periodKey}:${period.from}:${period.to}`;
  const customValid = draft.from !== "" && draft.to !== "" && draft.from <= draft.to;

  const choose = (key: PeriodKey) => {
    if (key === "custom") {
      setPeriodKey("custom");
      if (custom) setDraft(custom);
    } else {
      setPeriodKey(key);
    }
  };

  const periodButton = (key: PeriodKey) =>
    `cursor-pointer rounded-sm px-gutter-sm py-gutter-xs font-body text-body-sm ${
      periodKey === key ? "bg-primary font-medium text-pure-white" : "text-muted-light hover:text-primary"
    }`;

  return (
    <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-gutter-xl p-gutter-lg lg:p-gutter-xl">
      <section className="flex flex-col gap-gutter-md lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-headline-lg text-on-surface-light">
            {t.greeting.replace("{name}", firstName ?? t.defaultName)}
          </h1>
          <p className="mt-1 font-body text-body-md text-muted-light">{t.intro}</p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div
            role="group"
            aria-label={t.periodLabel}
            className="inline-flex flex-wrap items-center gap-1 rounded-base border border-outline-light bg-surface-light p-1"
          >
            {PERIOD_KEYS.map((key) => (
              <button key={key} type="button" aria-pressed={periodKey === key} onClick={() => choose(key)} className={periodButton(key)}>
                {t.periods[key]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              downloadCsv(snapshot.current.rows, period);
              setToast(true);
            }}
            className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-base bg-primary px-gutter-md py-gutter-xs font-body text-body-sm font-medium text-on-primary hover:bg-secondary"
          >
            <Download size={16} aria-hidden="true" />
            <span>{t.export}</span>
          </button>
        </div>
      </section>

      {periodKey === "custom" && (
        <section className="flex flex-wrap items-end gap-gutter-sm rounded-md border border-outline-light bg-surface-light p-gutter-md shadow-admin-card">
          <label className="flex flex-col gap-1 font-label text-label-md text-on-surface-light">
            {t.customFrom}
            <input
              type="date"
              value={draft.from}
              max={draft.to || undefined}
              onChange={(event) => setDraft((d) => ({ ...d, from: event.target.value }))}
              className="rounded-base border border-outline-light bg-surface-light px-3 py-1.5 font-body text-body-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/25"
            />
          </label>
          <label className="flex flex-col gap-1 font-label text-label-md text-on-surface-light">
            {t.customTo}
            <input
              type="date"
              value={draft.to}
              min={draft.from || undefined}
              onChange={(event) => setDraft((d) => ({ ...d, to: event.target.value }))}
              className="rounded-base border border-outline-light bg-surface-light px-3 py-1.5 font-body text-body-sm outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/25"
            />
          </label>
          <button
            type="button"
            disabled={!customValid}
            onClick={() => setCustom(draft)}
            className="cursor-pointer rounded-base bg-primary px-gutter-md py-gutter-xs font-body text-body-sm font-medium text-on-primary hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t.customApply}
          </button>
        </section>
      )}

      {toast && (
        <div role="status" className="flex items-center justify-between rounded-base border border-outline-light bg-surface-lavender px-gutter-md py-gutter-sm">
          <span className="font-body text-body-sm font-medium text-on-surface-lavender">{t.exportDone}</span>
          <button type="button" onClick={() => setToast(false)} className="cursor-pointer font-label text-label-sm text-primary underline">
            {t.dismiss}
          </button>
        </div>
      )}

      <DashboardBody
        key={bodyKey}
        lang={lang}
        t={t}
        period={period}
        onSnapshot={(value) => {
          snapshot.current = value;
        }}
      />
    </main>
  );
}
