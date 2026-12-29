// Graphiques SVG du Dashboard, conformes à la maquette (aucune dépendance externe).
// Ils sont alimentés par des données réelles ; tant que le backend ne les fournit pas,
// le Dashboard affiche un état « non disponible » à la place.

const AXIS = "#4E415E";
const GRID = "#EDE9FE";
const BASE = "#DDD6FE";

function niceMax(value: number): number {
  if (value <= 0) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [0.5, 1, 2, 2.5, 5, 10].map((s) => s * magnitude).find((s) => s * 4 >= value) ?? magnitude * 10;
  return step * 4;
}

function compact(value: number): string {
  if (value >= 1_000_000) return `${+(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${+(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
}

export type RevenuePoint = { label: string; current: number; previous: number };

export function RevenueChart({ points, ariaLabel }: { points: RevenuePoint[]; ariaLabel: string }) {
  const max = niceMax(Math.max(...points.flatMap((p) => [p.current, p.previous]), 0));
  const x = (i: number) => (points.length === 1 ? 338 : 64 + (i * (612 - 64)) / (points.length - 1));
  const y = (v: number) => 208 - (v / max) * 184;
  const line = (key: "current" | "previous") => points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)} ${y(p[key])}`).join(" ");
  const area = `${line("current")} L${x(points.length - 1)} 208 L${x(0)} 208 Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox="0 0 640 240" className="h-60 w-full" role="img" aria-label={ariaLabel}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6D28D9" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[1, 0.75, 0.5, 0.25].map((f) => (
          <g key={f}>
            <line x1="56" y1={24 + (1 - f) * 184} x2="620" y2={24 + (1 - f) * 184} stroke={GRID} strokeWidth="1" />
            <text x="48" y={28 + (1 - f) * 184} textAnchor="end" fill={AXIS} fontSize="11">
              {compact(max * f)}
            </text>
          </g>
        ))}
        <line x1="56" y1="208" x2="620" y2="208" stroke={BASE} strokeWidth="1" />
        <path d={line("previous")} fill="none" stroke="#C4B5FD" strokeWidth="2.5" strokeDasharray="5 5" />
        <path d={area} fill="url(#revGrad)" />
        <path d={line("current")} fill="none" stroke="#4C1D95" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => {
          const last = i === points.length - 1;
          return last ? (
            <circle key={p.label} cx={x(i)} cy={y(p.current)} r="5" fill="#6D28D9" stroke="#FFFFFF" strokeWidth="2" />
          ) : (
            <circle key={p.label} cx={x(i)} cy={y(p.current)} r="4" fill="#4C1D95" />
          );
        })}
        {points.map((p, i) => (
          <text
            key={`l-${p.label}`}
            x={x(i)}
            y="228"
            textAnchor="middle"
            fill={i === points.length - 1 ? "#4C1D95" : AXIS}
            fontWeight={i === points.length - 1 ? 600 : 400}
            fontSize="11"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

export type BarPoint = { label: string; value: number };

export function ActivityBars({ points, ariaLabel }: { points: BarPoint[]; ariaLabel: string }) {
  const max = niceMax(Math.max(...points.map((p) => p.value), 0));
  const peak = Math.max(...points.map((p) => p.value));
  const slot = 368 / Math.max(points.length, 1);
  const color = (v: number) => (v === peak ? "#4C1D95" : v >= peak * 0.75 ? "#6D28D9" : v >= peak * 0.5 ? "#8B5CF6" : "#C4B5FD");

  return (
    <svg viewBox="0 0 420 240" className="h-60 w-full" role="img" aria-label={ariaLabel}>
      {[1, 0.75, 0.5, 0.25].map((f) => (
        <g key={f}>
          <line x1="36" y1={204 - f * 168} x2="404" y2={204 - f * 168} stroke={GRID} strokeWidth="1" />
          <text x="28" y={208 - f * 168} textAnchor="end" fill={AXIS} fontSize="11">
            {compact(max * f)}
          </text>
        </g>
      ))}
      <line x1="36" y1="204" x2="404" y2="204" stroke={BASE} strokeWidth="1" />
      {points.map((p, i) => {
        const h = (p.value / max) * 168;
        const cx = 36 + slot * i + slot / 2;
        return (
          <g key={p.label}>
            <rect x={cx - 14} y={204 - h} width="28" height={Math.max(h, 0)} rx="6" fill={color(p.value)} />
            <text
              x={cx}
              y="224"
              textAnchor="middle"
              fill={p.value === peak ? "#4C1D95" : AXIS}
              fontWeight={p.value === peak ? 600 : 400}
              fontSize="11"
            >
              {p.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const DONUT_COLORS = ["#4C1D95", "#6D28D9", "#8B5CF6", "#C4B5FD", "#291344", "#EDE9FE"];

export type DonutSlice = { label: string; value: number };

export function CategoryDonut({
  slices,
  total,
  centerLabel,
  ariaLabel,
}: {
  slices: DonutSlice[];
  total: number;
  centerLabel: string;
  ariaLabel: string;
}) {
  const circumference = 2 * Math.PI * 44;
  const sum = slices.reduce((acc, s) => acc + s.value, 0) || 1;
  // Longueur et décalage cumulé de chaque portion de l'anneau.
  const arcs = slices.map((slice, i) => ({
    slice,
    length: (slice.value / sum) * circumference,
    offset: slices.slice(0, i).reduce((acc, s) => acc + (s.value / sum) * circumference, 0),
  }));

  return (
    <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label={ariaLabel}>
      <circle cx="60" cy="60" r="44" fill="none" stroke="#EDE9FE" strokeWidth="18" />
      {arcs.map(({ slice, length, offset }, i) => (
        <circle
          key={slice.label}
          cx="60"
          cy="60"
          r="44"
          fill="none"
          stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
          strokeWidth="18"
          strokeDasharray={`${length} ${circumference}`}
          strokeDashoffset={-offset}
          transform="rotate(-90 60 60)"
        />
      ))}
      <text x="60" y="58" textAnchor="middle" fill="#160B25" fontSize="14" fontWeight="700">
        {total.toLocaleString()}
      </text>
      <text x="60" y="72" textAnchor="middle" fill={AXIS} fontSize="9">
        {centerLabel}
      </text>
    </svg>
  );
}
