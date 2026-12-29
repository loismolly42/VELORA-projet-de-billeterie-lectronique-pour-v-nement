import { surface } from "@/features/invitation-templates/admin/ui";
import { fill } from "@/features/event-management/components/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import type { monthly, Summary } from "./data";

type Texts = AdminTexts["invitations"];

export function EvolutionChart({ t, months }: { t: Texts; months: ReturnType<typeof monthly> }) {
  const max = Math.max(1, ...months.map((m) => Math.max(m.generated, m.sent)));
  const points = (key: "generated" | "sent") => months.map((m, i) => `${(i + 0.5) * 100},${190 - (m[key] / max) * 170}`).join(" ");
  const series = [
    { key: "generated" as const, label: t.chart.generated, color: "#4C1D95" },
    { key: "sent" as const, label: t.chart.sent, color: "#8B5CF6" },
  ];

  return (
    <section aria-label={t.chart.title} className={`${surface} p-gutter-md lg:col-span-7`}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md">{t.chart.title}</h2>
        <ul className="flex flex-wrap gap-gutter-sm font-label text-label-sm">
          {series.map((s) => (
            <li key={s.key} className="flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</li>
          ))}
          <li className="flex items-center gap-1 text-muted-light"><span className="h-2 w-2 rounded-full border border-dashed border-bright-violet" />{t.chart.viewed}</li>
        </ul>
      </div>
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true" className="mt-gutter-md h-44 w-full">
        {[20, 76, 133, 190].map((y) => <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#EDE9FE" vectorEffect="non-scaling-stroke" />)}
        {series.map((s) => <polyline key={s.key} points={points(s.key)} fill="none" stroke={s.color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <ol className="grid grid-cols-6 text-center font-label text-label-sm text-muted-light">
        {months.map((m) => (
          <li key={m.label}>
            {m.label}
            <span className="block font-mono text-mono-sm text-on-surface-light">{m.generated}</span>
            <span className="sr-only"> {t.chart.generated}, {m.sent} {t.chart.sent}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function RsvpDonut({ t, summary, percent }: { t: Texts; summary: Summary; percent: (value: number) => string }) {
  const parts = [
    { label: t.answers.CONFIRME, value: summary.yes, color: "#10B981" },
    { label: t.answers.ATTENTE, value: summary.waiting, color: "#8B5CF6" },
    { label: t.answers.DECLINE, value: summary.no, color: "#BA1A1A" },
  ];
  const total = summary.reached || 1;

  return (
    <section aria-label={t.donut.title} className={`${surface} flex flex-col p-gutter-md lg:col-span-5`}>
      <h2 className="font-title text-title-md">{t.donut.title}</h2>
      <div className="flex flex-1 flex-wrap items-center justify-center gap-gutter-lg py-gutter-md">
        <div className="relative h-32 w-32">
          <svg viewBox="0 0 36 36" aria-hidden="true" className="h-full w-full -rotate-90">
            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#EDE9FE" strokeWidth="4" />
            {parts.map((part, i) => (
              <circle key={part.label} cx="18" cy="18" r="15.915" fill="none" stroke={part.color} strokeWidth="4"
                strokeDasharray={`${(part.value / total) * 100} 100`}
                strokeDashoffset={-parts.slice(0, i).reduce((sum, p) => sum + (p.value / total) * 100, 0)} />
            ))}
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-label text-label-md">{summary.reached ? percent((summary.yes / total) * 100) : "—"}</span>
        </div>
        <ul className="min-w-40 space-y-gutter-xs font-body text-body-sm">
          {parts.map((part) => (
            <li key={part.label} className="flex items-center gap-gutter-xs">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: part.color }} />
              {part.label}
              <span className="ml-auto pl-gutter-md font-semibold">{summary.reached ? percent((part.value / total) * 100) : "—"}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="border-t border-outline-light pt-gutter-sm font-body text-body-sm text-muted-light">{fill(t.donut.basis, { n: summary.reached })}</p>
    </section>
  );
}
