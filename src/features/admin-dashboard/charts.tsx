// Graphiques en SVG du tableau de bord ; chaque valeur est aussi lisible par un lecteur d'écran.

type Point = { label: string; current: number; previous: number };

export function RevenueChart({ points, format, compact, currentLabel, previousLabel }: { points: Point[]; format: (value: number) => string; compact: (value: number) => string; currentLabel: string; previousLabel: string }) {
  const max = Math.max(1, ...points.flatMap((p) => [p.current, p.previous]));
  const x = (i: number) => (points.length > 1 ? 64 + (i * 548) / (points.length - 1) : 338);
  const y = (value: number) => 200 - (value / max) * 170;
  const line = (key: "current" | "previous") => points.map((p, i) => `${x(i)},${y(p[key])}`).join(" ");
  // Une étiquette sur deux quand elles sont nombreuses.
  const step = points.length > 7 ? 2 : 1;

  return (
    <>
      <svg viewBox="0 0 640 232" className="w-full" aria-hidden="true">
        {[0, 0.5, 1].map((part) => (
          <g key={part}>
            <line x1="56" x2="620" y1={y(max * part)} y2={y(max * part)} stroke="#EDE9FE" />
            <text x="48" y={y(max * part) + 4} textAnchor="end" fontSize="11" fill="#4E415E">{compact(max * part)}</text>
          </g>
        ))}
        <polyline points={line("previous")} fill="none" stroke="#C4B5FD" strokeWidth="2.5" strokeDasharray="5 5" />
        <polygon points={`${x(0)},200 ${line("current")} ${x(points.length - 1)},200`} fill="#6D28D9" fillOpacity="0.1" />
        <polyline points={line("current")} fill="none" stroke="#4C1D95" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(p.current)} r="4" fill="#4C1D95"><title>{`${p.label} : ${format(p.current)}`}</title></circle>
            {(points.length - 1 - i) % step === 0 && <text x={x(i)} y="222" textAnchor="middle" fontSize="11" fill="#4E415E">{p.label}</text>}
          </g>
        ))}
      </svg>
      <ul className="sr-only">{points.map((p, i) => <li key={i}>{p.label} : {currentLabel} {format(p.current)}, {previousLabel} {format(p.previous)}</li>)}</ul>
    </>
  );
}

export function Bars({ bars }: { bars: { label: string; value: number }[] }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <ul className="flex h-52 items-end justify-between gap-gutter-sm border-b border-outline-light">
      {bars.map((bar, i) => (
        <li key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="font-label text-label-sm tabular-nums">{bar.value}</span>
          <span aria-hidden="true" className={`w-full max-w-8 rounded-t-sm ${bar.value === max && bar.value > 0 ? "bg-primary" : "bg-accent"}`} style={{ height: `${(bar.value / max) * 75}%` }} />
          <span className="font-label text-label-sm text-muted-light">{bar.label}</span>
        </li>
      ))}
    </ul>
  );
}
