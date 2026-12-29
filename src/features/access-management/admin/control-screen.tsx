"use client";

import { CircleCheck, CircleX, Keyboard, Lock, QrCode, ScanLine, ShieldCheck, TriangleAlert, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { scanTicket } from "@/features/access-management/agent/api";
import { QrScanner } from "@/features/access-management/agent/qr-scanner";
import { fill } from "@/features/event-management/components/ui";
import { field, ghostButton, KpiCard, medium, primaryButton, surface } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { loadControl, sameDay, type ControlData, type ControlTicket } from "./data";
import { History } from "./history";
import { ResultCard, type Outcome } from "./result-card";

type Props = { lang: Locale; scanner: Dictionary["agent"]; types: Record<string, string> };

const normalise = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

export function ControlScreen({ lang, scanner, types }: Props) {
  const t = adminTexts(lang).control;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const [data, setData] = useState<ControlData | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>({ kind: "idle" });
  const [manual, setManual] = useState(false);
  const [query, setQuery] = useState("");
  // Un seul contrôle à la fois.
  const locked = useRef(false);
  // Dernier QR lu par la caméra : il doit quitter le champ avant d'être relu.
  const seen = useRef({ code: "", at: 0 });

  const reload = useCallback(
    (): Promise<ControlData | null> =>
      loadControl().then(
        (next) => { setData(next); setNow(Date.now()); setFailed(false); return next; },
        () => { setFailed(true); return null; },
      ),
    [],
  );

  useEffect(() => {
    void reload();
    const timer = setInterval(() => { if (!document.hidden) void reload(); }, 30_000);
    return () => clearInterval(timer);
  }, [reload]);

  /** Envoie le passage au serveur : c'est lui qui décide, et qui journalise. */
  const record = useCallback(
    async (item: ControlTicket) => {
      if (locked.current) return;
      locked.current = true;
      setOutcome({ kind: "busy" });
      try {
        const response = await scanTicket(item.ticket.id);
        const fresh = await reload();
        const after = { ...item, ticket: { ...item.ticket, ...response.billet } };
        if (response.resultat === "ACCEPTE") setOutcome({ kind: "granted", item: after, at: new Date(response.date_heure_scan) });
        else if (response.resultat === "DEJA_UTILISE") {
          const previous = fresh?.checks.find((c) => c.billetId === item.ticket.id && c.result === "ACCEPTE") ?? null;
          setOutcome({ kind: "used", item: after, previous, recorded: true });
        } else {
          const status = response.billet.statut;
          setOutcome({ kind: "denied", item: after, reason: response.resultat === "EXPIRE" || status === "EXPIRE" ? "expired" : status === "ANNULE" ? "cancelled" : "inactive", recorded: true });
        }
      } catch {
        setOutcome({ kind: "failed" });
      } finally {
        locked.current = false;
      }
    },
    [reload],
  );

  /** Vérification sans enregistrement, à partir des données à jour. */
  const inspect = useCallback((item: ControlTicket, source: ControlData) => {
    const { statut } = item.ticket;
    if (statut === "UTILISE") {
      const previous = source.checks.find((c) => c.billetId === item.ticket.id && c.result === "ACCEPTE") ?? null;
      setOutcome({ kind: "used", item, previous, recorded: false });
    } else if (statut !== "VALIDE") {
      setOutcome({ kind: "denied", item, reason: statut === "EXPIRE" ? "expired" : statut === "ANNULE" ? "cancelled" : "inactive", recorded: false });
    } else if (item.expired) {
      setOutcome({ kind: "denied", item, reason: "expired", recorded: false });
    } else if (item.closed) {
      setOutcome({ kind: "denied", item, reason: "closed", recorded: false });
    } else {
      setOutcome({ kind: "pending", item });
    }
  }, []);

  /** QR code lu (caméra, photo ou douchette). */
  const handleCode = useCallback(
    async (code: string) => {
      if (locked.current) return;
      locked.current = true;
      setOutcome({ kind: "busy" });
      const fresh = await reload();
      locked.current = false;
      if (!fresh) return setOutcome({ kind: "failed" });
      const item = fresh.tickets.find((candidate) => candidate.ticket.code_unique === code);
      if (!item) return setOutcome({ kind: "invalid" });
      // Un billet valide attend la confirmation ; une tentative refusée est journalisée tout de suite.
      if (item.ticket.statut === "VALIDE" && !item.expired) inspect(item, fresh);
      else await record(item);
    },
    [reload, inspect, record],
  );

  const onScannerCode = useCallback(
    (code: string, source: "camera" | "photo") => {
      if (source === "camera") {
        const at = Date.now();
        const repeated = seen.current.code === code && at - seen.current.at < 4000;
        seen.current = { code, at };
        if (repeated) return;
      }
      void handleCode(code);
    },
    [handleCode],
  );

  async function search(submit: FormEvent) {
    submit.preventDefault();
    const text = query.trim();
    if (locked.current || text.length < 2) return;
    if (/^[0-9a-f-]{36}$/i.test(text)) return void handleCode(text.toLowerCase());
    setOutcome({ kind: "busy" });
    const fresh = await reload();
    if (!fresh) return setOutcome({ kind: "failed" });
    const needle = normalise(text);
    const matches = fresh.tickets.filter((item) => normalise(item.reference).includes(needle) || normalise(item.guest).includes(needle));
    if (matches.length === 0) setOutcome({ kind: "invalid" });
    else if (matches.length === 1) inspect(matches[0], fresh);
    else setOutcome({ kind: "choose", matches });
  }

  function reset() {
    setQuery("");
    seen.current = { ...seen.current, at: Date.now() };
    setOutcome({ kind: "idle" });
  }

  if (!data) {
    return failed ? (
      <div className="flex flex-col items-start gap-gutter-sm">
        <p role="alert" className="font-body text-body-sm text-error">{t.loadError}</p>
        <button type="button" onClick={() => void reload()} className={`${ghostButton} ${medium}`}>{t.retry}</button>
      </div>
    ) : <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>;
  }

  const today = data.checks.filter((check) => sameDay(check.at, new Date(now)));
  const count = (...results: string[]) => today.filter((check) => results.includes(check.result)).length;
  const allowed = count("ACCEPTE");
  const number = (value: number) => value.toLocaleString(locale);
  const rate = today.length ? `${((allowed / today.length) * 100).toLocaleString(locale, { maximumFractionDigits: 1 })} %` : "";
  const cards: { label: string; value: string; note: string; icon: LucideIcon; tone?: string; noteTone?: string }[] = [
    { label: t.kpi.total, value: number(today.length), note: t.kpi.allEvents, icon: QrCode },
    { label: t.kpi.allowed, value: number(allowed), note: rate && fill(t.kpi.validation, { p: rate }), icon: CircleCheck, tone: "bg-success/15 text-on-success", noteTone: "text-on-success" },
    { label: t.kpi.refused, value: number(count("INVALIDE", "EXPIRE")), note: t.kpi.refusedNote, icon: CircleX, tone: "bg-error/10 text-error" },
    { label: t.kpi.used, value: number(count("DEJA_UTILISE")), note: t.kpi.usedNote, icon: TriangleAlert, tone: "bg-[#FFEDD5] text-[#9A3412]" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="min-w-0">
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg">{t.title}</h1>
          <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
        </div>
        <p className="inline-flex items-center gap-2 rounded-full border border-outline-light bg-surface-lavender px-3 py-1.5 font-label text-label-sm text-primary">
          <ShieldCheck size={15} aria-hidden="true" /> {t.badge}
        </p>
      </div>

      {failed && <p role="alert" className="font-body text-body-sm text-error">{t.loadError}</p>}

      <ul className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <KpiCard key={card.label} {...card} />)}
      </ul>

      <div className="grid items-stretch gap-gutter-md lg:grid-cols-12">
        <div className={`${surface} flex min-w-0 flex-col gap-gutter-sm p-gutter-md lg:col-span-7`}>
          <QrScanner t={scanner} disabled={false} paused={outcome.kind !== "idle"} onCode={onScannerCode} />
          <p className="font-body text-body-sm text-muted-light">{t.scanHint}</p>
          <button type="button" aria-expanded={manual} onClick={() => setManual((open) => !open)} className={`${ghostButton} ${medium}`}>
            <Keyboard size={16} aria-hidden="true" /> {t.manual}
          </button>
          {manual && (
            <form onSubmit={(e) => void search(e)} className="flex flex-col gap-gutter-xs rounded-base border border-outline-light bg-surface-lavender/40 p-gutter-sm sm:flex-row">
              <input autoFocus aria-label={t.manualLabel} placeholder={t.manualPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" className={`${field} flex-1 font-mono`} />
              <button type="submit" disabled={query.trim().length < 2} className={`${primaryButton} ${medium}`}>{t.check}</button>
            </form>
          )}
        </div>

        <div className={`${surface} flex min-w-0 flex-col justify-between gap-gutter-md p-gutter-md lg:col-span-5`}>
          <div className="flex flex-col gap-gutter-md">
            <h2 className="border-b border-outline-light pb-gutter-sm font-display text-title-lg">{t.resultTitle}</h2>
            <div aria-live="assertive">
              <ResultCard t={t} locale={locale} types={types} outcome={outcome} onConfirm={(item) => void record(item)} onPick={(item) => inspect(item, data)} />
            </div>
            {outcome.kind !== "idle" && outcome.kind !== "busy" && (
              <button type="button" onClick={reset} className={`${ghostButton} ${medium}`}><ScanLine size={16} aria-hidden="true" /> {t.next}</button>
            )}
          </div>
          <p className="flex items-start gap-2 rounded-base border border-outline-light bg-surface-lavender/40 p-gutter-sm font-body text-body-sm text-muted-light">
            <Lock size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" /> {t.security}
          </p>
        </div>
      </div>

      <History t={t} locale={locale} types={types} checks={data.checks} now={now} />
    </>
  );
}
