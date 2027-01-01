import { surface } from "@/features/invitation-templates/admin/ui";

const card = `${surface} flex flex-col gap-gutter-md p-gutter-md sm:p-gutter-lg`;
const title = "font-display text-title-md";

export function CreationsChart({ label, months }: { label: string; months: { key: number; label: string; value: number }[] }) {
  const max = Math.max(1, ...months.map((m) => m.value));
  const at = (value: number, i: number) => ({ x: 30 + i * 60, y: 112 - (value / max) * 90 });

  return (
    <article aria-label={label} className={card}>
      <h2 className={title}>{label}</h2>
      <svg viewBox="0 0 360 150" className="h-36 w-full" aria-hidden="true">
        {[22, 67, 112].map((y) => <line key={y} x1="20" x2="344" y1={y} y2={y} stroke="#EDE9FE" />)}
        <polyline points={months.map((m, i) => `${at(m.value, i).x},${at(m.value, i).y}`).join(" ")} fill="none" stroke="#4C1D95" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {months.map((m, i) => (
          <g key={m.key}>
            <circle {...{ cx: at(m.value, i).x, cy: at(m.value, i).y }} r="4" fill="#4C1D95" />
            <text x={at(m.value, i).x} y={at(m.value, i).y - 8} textAnchor="middle" fontSize="11" fill="#160B25">{m.value}</text>
            <text x={at(m.value, i).x} y="136" textAnchor="middle" fontSize="11" fill="#4E415E">{m.label}</text>
          </g>
        ))}
      </svg>
      <ul className="sr-only">{months.map((m) => <li key={m.key}>{m.label} : {m.value}</li>)}</ul>
    </article>
  );
}

export function StatusBars({ label, parts }: { label: string; parts: { label: string; percent: number; text: string; color: string }[] }) {
  return (
    <article aria-label={label} className={card}>
      <h2 className={title}>{label}</h2>
      <ul className="flex flex-col gap-gutter-sm font-body text-body-sm">
        {parts.map((part) => (
          <li key={part.label}>
            <div className="mb-1 flex justify-between gap-gutter-sm"><span>{part.label}</span><span className="font-semibold tabular-nums">{part.text}</span></div>
            <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-lavender">
              <div className={`h-full rounded-full ${part.color}`} style={{ width: `${part.percent}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

const SHADES = ["#4C1D95", "#6D28D9", "#8B5CF6", "#C4B5FD", "#291344", "#160B25"];

export function CategoryDonut({ label, total, parts, empty }: { label: string; total: number; parts: { label: string; value: number; text: string }[]; empty: string }) {
  const share = (value: number) => (total ? (value / total) * 100 : 0);
  return (
    <article aria-label={label} className={card}>
      <h2 className={title}>{label}</h2>
      {total === 0 ? <p className="font-body text-body-sm text-muted-light">{empty}</p> : (
        <div className="flex items-center gap-gutter-md">
          <div className="relative h-24 w-24 shrink-0">
            <svg viewBox="0 0 36 36" aria-hidden="true" className="h-full w-full -rotate-90">
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#EDE9FE" strokeWidth="5" />
              {parts.map((part, i) => (
                <circle key={part.label} cx="18" cy="18" r="15.915" fill="none" stroke={SHADES[i]} strokeWidth="5"
                  strokeDasharray={`${share(part.value)} 100`} strokeDashoffset={-parts.slice(0, i).reduce((sum, p) => sum + share(p.value), 0)} />
              ))}
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-label text-label-md tabular-nums">{total}</span>
          </div>
          <ul className="min-w-0 flex-1 font-body text-body-sm">
            {parts.map((part, i) => (
              <li key={part.label} className="flex items-center gap-gutter-xs py-0.5">
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: SHADES[i] }} />
                <span className="truncate">{part.label}</span>
                <span className="ml-auto shrink-0 font-semibold tabular-nums">{part.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
