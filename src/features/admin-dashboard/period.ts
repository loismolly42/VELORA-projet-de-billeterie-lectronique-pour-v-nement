// Périodes du filtre du Dashboard et période précédente de même durée (pour les tendances).

export const PERIOD_KEYS = ["today", "last7", "last30", "last12m", "custom"] as const;
export type PeriodKey = (typeof PERIOD_KEYS)[number];

export type ResolvedPeriod = {
    from: string;
    to: string;
    prevFrom: string;
    prevTo: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function toIsoDate(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fromIso(value: string): Date {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d, 12);
}

function addDays(date: Date, days: number): Date {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + days);
    return copy;
}

function daysBetween(from: Date, to: Date): number {
    return Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1;
}

export function resolvePeriod(
    key: PeriodKey,
    custom?: { from: string; to: string },
    now: Date = new Date(),
): ResolvedPeriod {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    let from = today;
    let to = today;

    switch (key) {
        case "today":
            break;
        case "last7":
            from = addDays(today, -6);
            break;
        case "last30":
            from = addDays(today, -29);
            break;
        case "last12m":
            from = addDays(new Date(today.getFullYear(), today.getMonth() - 12, today.getDate(), 12), 1);
            break;
        case "custom":
            if (custom) {
                from = fromIso(custom.from);
                to = fromIso(custom.to);
            }
            break;
    }

    const length = daysBetween(from, to);
    const prevTo = addDays(from, -1);
    const prevFrom = addDays(prevTo, -(length - 1));

    return { from: toIsoDate(from), to: toIsoDate(to), prevFrom: toIsoDate(prevFrom), prevTo: toIsoDate(prevTo) };
}

// Variation en pourcentage ; null si elle n'est pas calculable (période précédente vide).
export function percentChange(current: number, previous: number): number | null {
    if (previous === 0) return current === 0 ? 0 : null;
    return (current - previous) / previous;
}
