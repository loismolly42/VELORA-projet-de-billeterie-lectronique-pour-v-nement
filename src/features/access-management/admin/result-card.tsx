import { Ban, CircleCheck, CircleX, Lock, ScanQrCode, TriangleAlert, UserCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { fill } from "@/features/event-management/components/ui";
import { primaryButton, medium } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { eventStart, type Check, type ControlTicket } from "./data";

export type Outcome =
  | { kind: "idle" }
  | { kind: "busy" }
  | { kind: "pending"; item: ControlTicket }
  | { kind: "granted"; item: ControlTicket; at: Date }
  | { kind: "used"; item: ControlTicket; previous: Check | null; recorded: boolean }
  | { kind: "denied"; item: ControlTicket; reason: "cancelled" | "expired" | "inactive" | "closed"; recorded: boolean }
  | { kind: "choose"; matches: ControlTicket[] }
  | { kind: "invalid" }
  | { kind: "failed" };

type Props = {
  t: AdminTexts["control"];
  locale: string;
  types: Record<string, string>;
  outcome: Outcome;
  onConfirm: (item: ControlTicket) => void;
  onPick: (item: ControlTicket) => void;
};

const TONES = {
  good: { box: "border-success bg-success/10", title: "text-on-success", badge: "bg-success/20 text-on-success" },
  used: { box: "border-[#EA580C] bg-[#FFF7ED]", title: "text-[#9A3412]", badge: "bg-[#FFEDD5] text-[#9A3412]" },
  bad: { box: "border-error bg-error/10", title: "text-error", badge: "bg-error/20 text-error" },
};

function Panel({ tone, icon: Icon, title, badge, rows, children }: {
  tone: keyof typeof TONES; icon: LucideIcon; title: string; badge: string; rows?: [string, ReactNode][]; children?: ReactNode;
}) {
  const style = TONES[tone];
  return (
    <div className={`flex flex-col gap-gutter-sm rounded-md border-2 p-gutter-md ${style.box}`}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className={`flex items-center gap-2 font-display text-title-lg ${style.title}`}><Icon size={24} aria-hidden="true" />{title}</p>
        <span className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${style.badge}`}>{badge}</span>
      </div>
      {rows && (
        <dl className="flex flex-col gap-2 border-t border-on-surface-light/10 pt-gutter-sm font-body text-body-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-gutter-sm">
              <dt className="text-muted-light">{label}</dt>
              <dd className="min-w-0 text-right font-semibold break-words">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </div>
  );
}

export function ResultCard({ t, locale, types, outcome, onConfirm, onPick }: Props) {
  const time = (value: Date) => value.toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const reference = (value: string) => <span className="font-mono text-mono-sm text-primary">{value}</span>;
  const who = (item: ControlTicket): [string, ReactNode][] => [
    [t.guest, item.guest || t.unknownGuest],
    [t.event, item.event?.nom ?? "—"],
    [t.organiser, item.organisation],
    [t.reference, reference(item.reference)],
  ];
  const full = (item: ControlTicket): [string, ReactNode][] => [
    ...who(item),
    [t.place, item.event ? `${eventStart(item.event).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })} • ${item.event.lieu}` : "—"],
    [t.type, types[item.ticket.type_billet] ?? item.ticket.type_billet],
  ];
  const note = (recorded: boolean) => !recorded && <p className="font-body text-body-sm text-muted-light">{t.notRecorded}</p>;

  switch (outcome.kind) {
    case "idle":
    case "busy":
      return (
        <div className="flex min-h-52 flex-col items-center justify-center gap-gutter-sm rounded-md border-2 border-dashed border-outline-light p-gutter-md text-center text-muted-light">
          <ScanQrCode size={36} className={outcome.kind === "busy" ? "animate-pulse text-primary" : ""} aria-hidden="true" />
          <p className="font-body text-body-sm">{outcome.kind === "busy" ? t.checking : t.idle}</p>
        </div>
      );
    case "pending":
      return (
        <Panel tone="good" icon={UserCheck} title={t.pendingTitle} badge={t.pendingBadge} rows={full(outcome.item)}>
          <button type="button" onClick={() => onConfirm(outcome.item)} className={`${primaryButton} ${medium} w-full`}>
            <CircleCheck size={16} aria-hidden="true" /> {t.confirm}
          </button>
        </Panel>
      );
    case "granted":
      return <Panel tone="good" icon={CircleCheck} title={t.okTitle} badge={t.okBadge} rows={[...full(outcome.item), [t.time, time(outcome.at)]]} />;
    case "used": {
      const { item, previous } = outcome;
      const at = item.ticket.date_utilisation ? new Date(item.ticket.date_utilisation) : previous?.at;
      return (
        <Panel tone="used" icon={TriangleAlert} title={t.usedTitle} badge={t.denied} rows={[
          ...who(item),
          [t.previous, at ? time(at) : "—"],
          [t.by, previous ? (previous.agent === null ? t.admin : previous.agent || t.agent) : "—"],
        ]}>
          {note(outcome.recorded)}
        </Panel>
      );
    }
    case "denied": {
      const badges = { cancelled: t.cancelledBadge, expired: t.expiredBadge, inactive: t.inactiveBadge, closed: t.closedBadge };
      const reason = outcome.reason === "closed" ? t.closedReason : t.inactiveReason;
      return (
        <Panel tone="bad" icon={Ban} title={t.deniedTitle} badge={badges[outcome.reason]} rows={who(outcome.item)}>
          <p className="font-body text-body-sm">{reason}</p>
          {outcome.reason !== "closed" && note(outcome.recorded)}
        </Panel>
      );
    }
    case "choose":
      return (
        <div className="flex flex-col gap-gutter-sm">
          <p className="font-label text-label-md">{fill(t.choose, { n: outcome.matches.length })}</p>
          <ul className="flex flex-col gap-gutter-xs">
            {outcome.matches.slice(0, 6).map((item) => (
              <li key={item.ticket.id}>
                <button type="button" onClick={() => onPick(item)} className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-gutter-xs rounded-sm border border-outline-light px-3 py-2 text-left hover:border-primary">
                  <span className="font-body text-body-sm font-semibold">{item.guest || t.unknownGuest} · {item.event?.nom ?? "—"}</span>
                  {reference(item.reference)}
                </button>
              </li>
            ))}
          </ul>
          {outcome.matches.length > 6 && <p className="font-body text-body-sm text-muted-light">{t.more}</p>}
        </div>
      );
    case "invalid":
      return <Panel tone="bad" icon={CircleX} title={t.invalidTitle} badge={t.rejected}><p className="font-body text-body-sm">{t.invalidReason}</p></Panel>;
    case "failed":
      return <Panel tone="bad" icon={Lock} title={t.failedTitle} badge={t.denied}><p className="font-body text-body-sm">{t.failedReason}</p></Panel>;
  }
}
