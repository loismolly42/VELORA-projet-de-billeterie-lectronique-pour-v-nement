import { Ban, CircleCheck, CircleHelp, QrCode, ScanQrCode, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { fill } from "@/features/event-management/components/ui";
import type { Ticket } from "@/features/event-management/types";
import type { Dictionary } from "@/i18n/dictionaries";

export type TicketDetails = { ticket: Ticket; guest: string; code: string; type: string; places: number };

export type Result =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "success"; details: TicketDetails; at: string }
  | { kind: "used"; details: TicketDetails; at: string | null }
  | { kind: "expired" | "inactive" | "verify"; details: TicketDetails }
  | { kind: "choose"; matches: TicketDetails[] }
  | { kind: "invalid" }
  | { kind: "noMatch"; query: string }
  | { kind: "other"; event: string }
  | { kind: "failed"; forbidden: boolean };

type Props = {
  t: Dictionary["agent"];
  locale: string;
  result: Result;
  eventName: string;
  onPick: (details: TicketDetails) => void;
  onAllow: (details: TicketDetails) => void;
};

const TONES = {
  success: { box: "border-success bg-success/10", disc: "bg-success text-on-success", title: "" },
  error: { box: "border-error bg-error/10", disc: "bg-error text-on-error", title: "text-error" },
  verify: { box: "border-vibrant-purple bg-surface-lavender", disc: "bg-primary-purple text-on-primary", title: "" },
} as const;

function Panel({ tone, icon, badge, title, children }: { tone: keyof typeof TONES; icon: ReactNode; badge: string; title: string; children?: ReactNode }) {
  const style = TONES[tone];
  return (
    <div className={`flex flex-col gap-gutter-md rounded-lg border-2 p-gutter-md sm:p-gutter-lg ${style.box}`}>
      <div className="flex items-center gap-gutter-md">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full shadow-sm ${style.disc}`}>{icon}</span>
        <div>
          <span className={`inline-block rounded-full px-3 py-0.5 font-label text-label-sm ${style.disc}`}>{badge}</span>
          <h3 className={`mt-1 font-display text-headline-md ${style.title}`}>{title}</h3>
        </div>
      </div>
      {children}
    </div>
  );
}

function Details({ rows, footer }: { rows: [string, ReactNode][]; footer?: [string, string] }) {
  return (
    <dl className="grid grid-cols-1 gap-gutter-md rounded-md border border-outline-light bg-pure-white p-gutter-md sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="font-label text-label-sm text-muted-light">{label}</dt>
          <dd className="font-title text-title-md break-words">{value}</dd>
        </div>
      ))}
      {footer && (
        <div className="flex items-center justify-between gap-gutter-sm border-t border-outline-light pt-2 sm:col-span-2">
          <dt className="font-label text-label-sm text-muted-light">{footer[0]}</dt>
          <dd className="font-mono text-mono-sm tabular-nums">{footer[1]}</dd>
        </div>
      )}
    </dl>
  );
}

export function ResultPanel({ t, locale, result, eventName, onPick, onAllow }: Props) {
  const time = (value: string | null) => (value ? new Date(value).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" }) : "—");
  const code = (value: string) => <span className="font-mono text-mono-sm text-primary-purple">{value}</span>;
  const basics = (d: TicketDetails): [string, ReactNode][] => [[t.guest, d.guest], [t.code, code(d.code)]];
  const full = (d: TicketDetails): [string, ReactNode][] => [
    ...basics(d),
    [t.type, d.type],
    [t.companions, d.places > 1 ? fill(t.withOthers, { n: d.places - 1, total: d.places }) : t.alone],
  ];
  const big = { size: 34, "aria-hidden": true } as const;

  switch (result.kind) {
    case "idle":
    case "busy":
      return (
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-gutter-md rounded-lg border-2 border-dashed border-outline-light p-gutter-lg text-center text-muted-light">
          <ScanQrCode size={40} className={result.kind === "busy" ? "animate-pulse text-primary-purple" : ""} aria-hidden="true" />
          <p className="font-body text-body-md">{result.kind === "busy" ? t.checking : t.waiting}</p>
        </div>
      );
    case "success":
      return (
        <Panel tone="success" icon={<CircleCheck {...big} />} badge={t.successBadge} title={t.success}>
          <Details rows={full(result.details)} footer={[t.time, time(result.at)]} />
        </Panel>
      );
    case "used":
      return (
        <Panel tone="error" icon={<Ban {...big} />} badge={t.usedBadge} title={t.refusedTitle}>
          <p className="font-body text-body-md">{t.used}</p>
          <Details rows={basics(result.details)} footer={[t.firstPass, time(result.at)]} />
        </Panel>
      );
    case "expired":
    case "inactive":
      return (
        <Panel tone="error" icon={<Ban {...big} />} badge={result.kind === "expired" ? t.expiredBadge : t.inactiveBadge} title={t.refusedTitle}>
          <p className="font-body text-body-md">{result.kind === "expired" ? t.expired : t.inactive}</p>
          <Details rows={basics(result.details)} />
        </Panel>
      );
    case "verify":
      return (
        <Panel tone="verify" icon={<CircleHelp {...big} />} badge={t.verifyBadge} title={t.verifyTitle}>
          <p className="font-body text-body-md">{t.verifyText}</p>
          <Details rows={full(result.details)} />
          <button type="button" onClick={() => onAllow(result.details)} className="w-full cursor-pointer rounded-full bg-primary-purple py-3.5 font-label text-label-lg text-on-primary hover:bg-vibrant-purple">{t.allow}</button>
        </Panel>
      );
    case "choose":
      return (
        <Panel tone="verify" icon={<CircleHelp {...big} />} badge={t.verifyBadge} title={fill(t.choose, { n: result.matches.length })}>
          <p className="font-body text-body-md">{t.chooseHint}</p>
          <ul className="flex flex-col gap-gutter-sm">
            {result.matches.slice(0, 6).map((match) => (
              <li key={match.ticket.id}>
                <button type="button" onClick={() => onPick(match)} className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-light bg-pure-white p-3 text-left hover:border-primary-purple">
                  <span className="font-title text-title-md">{match.guest}</span>
                  {code(match.code)}
                </button>
              </li>
            ))}
          </ul>
          {result.matches.length > 6 && <p className="font-label text-label-sm text-muted-light">{t.more}</p>}
        </Panel>
      );
    case "invalid":
    case "noMatch":
      return (
        <Panel tone="error" icon={<QrCode {...big} />} badge={t.invalidBadge} title={result.kind === "invalid" ? t.invalid : t.noMatch}>
          <p className="font-body text-body-md">{result.kind === "invalid" ? fill(t.invalidText, { event: eventName }) : fill(t.noMatchText, { query: result.query })}</p>
        </Panel>
      );
    case "other":
      return (
        <Panel tone="error" icon={<Ban {...big} />} badge={t.otherBadge} title={t.refusedTitle}>
          <p className="font-body text-body-md">{fill(t.other, { event: result.event })}</p>
        </Panel>
      );
    case "failed":
      return (
        <Panel tone="error" icon={<WifiOff {...big} />} badge={t.failedBadge} title={t.failed}>
          <p className="font-body text-body-md">{result.forbidden ? t.forbiddenText : t.failedText}</p>
        </Panel>
      );
  }
}
