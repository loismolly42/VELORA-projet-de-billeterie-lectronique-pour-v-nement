import { TrendingDown, TrendingUp, Layers, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ActivityEntry, PackUsage, TemplateUsage } from "../api";
import {
  ActivityBars,
  CategoryDonut,
  DONUT_COLORS,
  RevenueChart,
  type BarPoint,
  type DonutSlice,
  type RevenuePoint,
} from "./charts";

export type Remote<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "unavailable" }
  | { status: "ready"; value: T };

type T = Dictionary["admin"]["dashboard"];

const cardClass = "rounded-md border border-outline-light bg-surface-light shadow-admin-card";

function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-sm bg-surface-lavender ${className}`} />;
}

// ---------------------------------------------------------------- Indicateurs clés

export type KpiState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "unavailable" }
  | { status: "ready"; value: string; trend?: number | null };

export function KpiCard({
  label,
  icon: Icon,
  state,
  t,
  lang,
}: {
  label: string;
  icon: LucideIcon;
  state: KpiState;
  t: T;
  lang: Locale;
}) {
  const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

  return (
    <article className={`flex flex-col gap-gutter-sm p-gutter-md ${cardClass}`}>
      <div className="flex items-center justify-between">
        <span className="font-label text-label-md text-muted-light">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-base bg-surface-lavender text-primary">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>

      {state.status === "loading" && (
        <>
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-4 w-40" />
        </>
      )}
      {state.status === "ready" && (
        <>
          <div className="font-display text-headline-md text-on-surface-light tabular-nums">{state.value}</div>
          {state.trend !== undefined && state.trend !== null && (
            <div
              className={`flex items-center gap-1 font-label text-label-sm ${state.trend < 0 ? "text-error" : "text-on-success"}`}
            >
              {state.trend < 0 ? <TrendingDown size={14} aria-hidden="true" /> : <TrendingUp size={14} aria-hidden="true" />}
              <span>{t.trend.replace("{value}", percent.format(state.trend))}</span>
            </div>
          )}
        </>
      )}
      {state.status === "unavailable" && (
        <>
          <div className="font-display text-headline-md text-muted-light" aria-label={t.unavailable}>—</div>
          <div className="font-label text-label-sm text-muted-light">{t.unavailableHint}</div>
        </>
      )}
      {state.status === "error" && (
        <>
          <div className="font-display text-headline-md text-muted-light">—</div>
          <div className="font-label text-label-sm text-error">{t.loadError}</div>
        </>
      )}
    </article>
  );
}

// ---------------------------------------------------------------- Carte de graphique

export function ChartCard({
  title,
  subtitle,
  className = "",
  aside,
  children,
}: {
  title: string;
  subtitle?: string;
  className?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className={`flex flex-col gap-gutter-md p-gutter-lg ${cardClass} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-display text-title-lg text-on-surface-light">{title}</h2>
          {subtitle && <p className="font-body text-body-sm text-muted-light">{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </article>
  );
}

export function Unavailable({ t, height = "h-48" }: { t: T; height?: string }) {
  return (
    <div
      className={`flex ${height} flex-col items-center justify-center gap-1 rounded-base border border-dashed border-outline-light bg-surface-lavender/30 px-gutter-md text-center`}
    >
      <p className="font-title text-title-md text-on-surface-light">{t.unavailable}</p>
      <p className="font-body text-body-sm text-muted-light">{t.unavailableHint}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Graphiques (revenus, activité, catégories)
// Ces trois cartes attendent des séries agrégées que le backend actuel ne fournit pas :
// elles reçoivent un état « unavailable » et s'afficheront dès que les données existeront.

function chartState<V>(state: Remote<V>, t: T, render: (value: V) => ReactNode, height: string) {
  if (state.status === "loading") return <Skeleton className={`${height} w-full`} />;
  if (state.status === "unavailable") return <Unavailable t={t} height={height} />;
  if (state.status === "error") return <Unavailable t={{ ...t, unavailable: t.loadError, unavailableHint: "" }} height={height} />;
  return render(state.value);
}

export function RevenueCard({ state, t }: { state: Remote<RevenuePoint[]>; t: T }) {
  return (
    <ChartCard
      className="xl:col-span-7"
      title={t.revenue.title}
      subtitle={t.revenue.subtitle}
      aside={
        <div className="flex items-center gap-gutter-md font-label text-label-sm">
          <span className="inline-flex items-center gap-1.5 text-on-surface-light">
            <span className="inline-block h-1.5 w-3 rounded-full bg-primary" />
            {t.revenue.current}
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-light">
            <span className="inline-block h-1.5 w-3 rounded-full bg-lavender" />
            {t.revenue.previous}
          </span>
        </div>
      }
    >
      {chartState(state, t, (points) => <RevenueChart points={points} ariaLabel={t.revenue.title} />, "h-60")}
    </ChartCard>
  );
}

export type ActivitySeries = { weekly: BarPoint[]; monthly: BarPoint[] };

export function EventActivityCard({ state, t }: { state: Remote<ActivitySeries>; t: T }) {
  const [mode, setMode] = useState<"weekly" | "monthly">("weekly");
  const toggle = (value: "weekly" | "monthly") =>
    `cursor-pointer rounded-sm px-gutter-sm py-1 font-label text-label-sm ${
      mode === value ? "bg-primary text-pure-white" : "text-muted-light"
    }`;

  return (
    <ChartCard
      className="xl:col-span-5"
      title={t.activity.title}
      subtitle={t.activity.subtitle}
      aside={
        <div className="inline-flex rounded-sm border border-outline-light bg-surface-lavender/40 p-0.5">
          <button type="button" aria-pressed={mode === "weekly"} onClick={() => setMode("weekly")} className={toggle("weekly")}>
            {t.activity.weekly}
          </button>
          <button type="button" aria-pressed={mode === "monthly"} onClick={() => setMode("monthly")} className={toggle("monthly")}>
            {t.activity.monthly}
          </button>
        </div>
      }
    >
      {chartState(state, t, (series) => <ActivityBars points={series[mode]} ariaLabel={t.activity.title} />, "h-60")}
    </ChartCard>
  );
}

export function CategoriesCard({ state, t, lang }: { state: Remote<DonutSlice[]>; t: T; lang: Locale }) {
  const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });

  return (
    <ChartCard title={t.categories.title}>
      {chartState(
        state,
        t,
        (slices) => {
          const total = slices.reduce((acc, s) => acc + s.value, 0);
          return (
            <div className="flex items-center gap-gutter-md">
              <CategoryDonut slices={slices} total={total} centerLabel={t.categories.center} ariaLabel={t.categories.title} />
              <ul className="flex flex-1 flex-col gap-1.5 font-body text-body-sm">
                {slices.map((slice, i) => (
                  <li key={slice.label} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-outline-light"
                        style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}
                      />
                      {slice.label}
                    </span>
                    <span className="font-semibold tabular-nums">{percent.format(total ? slice.value / total : 0)}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        },
        "h-32",
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- Packs les plus utilisés

const PACK_BAR_COLORS = ["bg-primary", "bg-secondary", "bg-accent", "bg-lavender"];

export function PacksCard({ state, t, lang }: { state: Remote<PackUsage[]>; t: T; lang: Locale }) {
  const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });

  return (
    <ChartCard title={t.packs.title}>
      {state.status === "loading" && (
        <div className="flex flex-col gap-gutter-sm">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      )}
      {state.status === "unavailable" && <Unavailable t={t} />}
      {state.status === "error" && <Unavailable t={{ ...t, unavailable: t.loadError, unavailableHint: "" }} />}
      {state.status === "ready" && (state.value.length === 0 || state.value.every((p) => p.orders === 0)) && (
        <p className="font-body text-body-sm text-muted-light">{t.packs.empty}</p>
      )}
      {state.status === "ready" && state.value.some((p) => p.orders > 0) && (
        <div className="flex flex-col gap-gutter-sm">
          {state.value.map((pack, index) => (
            <div key={pack.id}>
              <div className="mb-1 flex justify-between font-body text-body-sm">
                <span className="font-medium">
                  {index + 1}. {pack.name}
                </span>
                <span className="font-semibold text-primary tabular-nums">{percent.format(pack.share)}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-lavender">
                <div
                  className={`h-full rounded-full ${PACK_BAR_COLORS[index % PACK_BAR_COLORS.length]}`}
                  style={{ width: `${Math.round(pack.share * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- Modèles les plus populaires

export function TemplatesCard({ state, t, lang }: { state: Remote<TemplateUsage[]>; t: T; lang: Locale }) {
  const number = new Intl.NumberFormat(lang);
  const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });

  return (
    <ChartCard title={t.templates.title}>
      {state.status === "loading" && (
        <div className="flex flex-col gap-gutter-sm">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      )}
      {state.status === "error" && <Unavailable t={{ ...t, unavailable: t.loadError, unavailableHint: "" }} />}
      {state.status === "ready" && state.value.length === 0 && (
        <p className="font-body text-body-sm text-muted-light">{t.templates.empty}</p>
      )}
      {state.status === "ready" && state.value.length > 0 && (
        <div className="flex flex-col gap-gutter-sm">
          {state.value.map((row) => (
            <div
              key={row.id}
              className="flex items-center justify-between gap-gutter-sm rounded-base border border-outline-light bg-surface-lavender/30 p-gutter-xs"
            >
              <div className="flex min-w-0 items-center gap-gutter-sm">
                {row.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={row.image} alt="" className="h-10 w-12 shrink-0 rounded-sm object-cover" />
                ) : (
                  <span className="flex h-10 w-12 shrink-0 items-center justify-center rounded-sm bg-surface-lavender text-primary">
                    <Layers size={18} aria-hidden="true" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-body text-body-sm font-semibold text-on-surface-light">{row.name}</p>
                  <p className="font-label text-label-sm text-muted-light">
                    {t.templates.usage.replace("{count}", number.format(row.usage))}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-surface-lavender px-2 py-0.5 font-label text-label-sm text-primary tabular-nums">
                {percent.format(row.share)}
              </span>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- Activité récente

export function RecentActivityCard({ state, t, lang }: { state: Remote<ActivityEntry[]>; t: T; lang: Locale }) {
  const date = new Intl.DateTimeFormat(lang, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  const th = "py-gutter-xs pr-gutter-sm";

  return (
    <article className={`flex flex-col gap-gutter-md p-gutter-lg xl:col-span-8 ${cardClass}`}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-display text-title-lg text-on-surface-light">{t.recent.title}</h2>
      </div>

      {state.status === "loading" && (
        <div className="flex flex-col gap-gutter-sm">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      )}
      {state.status === "error" && <Unavailable t={{ ...t, unavailable: t.loadError, unavailableHint: "" }} height="h-32" />}
      {state.status === "ready" && state.value.length === 0 && (
        <p className="font-body text-body-sm text-muted-light">{t.recent.empty}</p>
      )}
      {state.status === "ready" && state.value.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-light font-label text-label-sm tracking-wider text-muted-light uppercase">
                <th className={th}>{t.recent.user}</th>
                <th className={th}>{t.recent.action}</th>
                <th className={th}>{t.recent.resource}</th>
                <th className={th}>{t.recent.date}</th>
                <th className="py-gutter-xs text-right">{t.recent.module}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-light/70 font-body text-body-sm">
              {state.value.map((row) => (
                <tr key={row.id}>
                  <td className="py-gutter-sm pr-gutter-sm font-medium">
                    {row.userName ??
                      (row.userId !== null ? t.recent.unknownUser.replace("{id}", String(row.userId)) : t.recent.system)}
                  </td>
                  <td className="py-gutter-sm pr-gutter-sm">{row.description}</td>
                  <td className="py-gutter-sm pr-gutter-sm text-muted-light">{row.resource}</td>
                  <td className="py-gutter-sm pr-gutter-sm text-muted-light tabular-nums">{date.format(new Date(row.date))}</td>
                  <td className="py-gutter-sm text-right">
                    <span className="rounded-full bg-surface-lavender px-2.5 py-0.5 font-label text-label-sm text-primary">
                      {row.module}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------- Actions à traiter

// Aucune de ces files d'attente (demandes d'organisation, paiements à confirmer, événements
// signalés, demandes de support) n'est exposée par le backend actuel.
export function AttentionCard({ t }: { t: T }) {
  return (
    <ChartCard title={t.attention.title}>
      <Unavailable t={{ ...t, unavailableHint: t.attention.empty }} height="h-40" />
    </ChartCard>
  );
}

// ---------------------------------------------------------------- État du système

export type SystemState = "loading" | "up" | "down" | "unmonitored";

export function SystemStatusCard({ api, t }: { api: SystemState; t: T }) {
  const rows: { label: string; state: SystemState }[] = [
    { label: t.system.api, state: api },
    { label: t.system.database, state: api },
    { label: t.system.payments, state: "unmonitored" },
    { label: t.system.notifications, state: "unmonitored" },
  ];
  const summary = api === "down" ? t.system.degraded : t.system.healthy;

  const dot = (state: SystemState) =>
    state === "up" ? "bg-success" : state === "down" ? "bg-error" : "bg-outline-light";
  const text = (state: SystemState) =>
    state === "up" ? t.system.operational : state === "down" ? t.system.down : state === "loading" ? "…" : t.system.notMonitored;

  return (
    <article className={`flex flex-col gap-gutter-sm p-gutter-lg ${cardClass}`}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-display text-title-md text-on-surface-light">{t.system.title}</h2>
        {api !== "loading" && (
          <span className={`font-label text-label-sm ${api === "down" ? "text-error" : "text-on-success"}`}>{summary}</span>
        )}
      </div>
      <ul className="divide-y divide-outline-light/70 font-body text-body-sm">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between py-2">
            <span>{row.label}</span>
            <span
              className={`inline-flex items-center gap-1.5 font-label text-label-sm ${
                row.state === "up" ? "text-on-success" : row.state === "down" ? "text-error" : "text-muted-light"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${dot(row.state)}`} />
              {text(row.state)}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
