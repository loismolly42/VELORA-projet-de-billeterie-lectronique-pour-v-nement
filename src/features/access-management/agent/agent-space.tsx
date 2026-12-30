"use client";

import { CircleCheck, CircleX, Gem, LogOut, QrCode, RefreshCw, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { initialsOf } from "@/components/organizer/shell-frame";
import { routes } from "@/config";
import { fill, input } from "@/features/event-management/components/ui";
import { isCancelled, parseEventDate } from "@/features/event-management/dates";
import { DEFAULT_PLACES, guestName, shortCode } from "@/features/event-management/tickets";
import type { Evenement, Guest, Ticket } from "@/features/event-management/types";
import { logout } from "@/features/identity/api";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { getMission, scanTicket, type Mission } from "./api";
import { QrScanner } from "./qr-scanner";
import { ResultPanel, type Result, type TicketDetails } from "./result-panel";

type Props = { lang: Locale; t: Dictionary["agent"]; types: Record<string, string>; userName: string };

const box = "rounded-lg border border-outline-light bg-pure-white shadow-sm";
const normalise = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();

// Événement proposé à l'ouverture : le plus proche de maintenant parmi ceux encore ouverts.
function closest(events: Evenement[]): Evenement | undefined {
  const rank = (event: Evenement) =>
    ((event.statut === "TERMINEE" || isCancelled(event)) ? 1e15 : 0) + Math.abs(parseEventDate(event.date_debut).getTime() - Date.now());
  return [...events].sort((a, b) => rank(a) - rank(b))[0];
}

// Espace Agent (maquette « Espace Agent Desktop » et sa version mobile).
export function AgentSpace({ lang, t, types, userName }: Props) {
  const router = useRouter();
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const [mission, setMission] = useState<Mission | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<Result>({ kind: "idle" });
  const [query, setQuery] = useState("");
  const [leaving, setLeaving] = useState(false);
  // Un seul contrôle à la fois.
  const locked = useRef(false);
  // Dernier QR lu par la caméra : il doit quitter le champ avant d'être relu.
  const seen = useRef({ code: "", at: 0 });
  const resultArea = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const toLogin = useCallback(() => router.replace(withLocale(lang, routes.login)), [lang, router]);

  const reload = useCallback(
    (): Promise<Mission | null> =>
      getMission().then(
        (next) => {
          setMission(next);
          setFailed(false);
          return next;
        },
        (error) => {
          if (parseApiError(error).status === 401) toLogin();
          else setFailed(true);
          return null;
        },
      ),
    [toLogin],
  );

  useEffect(() => {
    void reload();
    const timer = setInterval(() => void reload(), 30000);
    return () => clearInterval(timer);
  }, [reload]);

  const event = useMemo(
    () => mission && (mission.events.find((e) => e.id === chosen) ?? closest(mission.events) ?? null),
    [mission, chosen],
  );
  // Fige le choix automatique : un rafraîchissement ne doit pas changer d'événement.
  if (event && chosen !== event.id) setChosen(event.id);

  const closed = !!event && (event.statut === "TERMINEE" || isCancelled(event));
  const scans = mission?.scans.filter((scan) => scan.evenement_id === event?.id) ?? [];
  const allowed = scans.filter((scan) => scan.resultat === "ACCEPTE").length;

  const details = useCallback(
    (ticket: Ticket, guests: Guest[]): TicketDetails => {
      const guest = guests.find((g) => g.id === ticket.invite_id);
      const places = (ticket.invitation as { personnalisation?: { places?: number } | null } | undefined)?.personnalisation?.places;
      return {
        ticket,
        guest: guest ? guestName(guest) : t.unknownGuest,
        code: shortCode(ticket),
        type: types[ticket.type_billet] ?? ticket.type_billet,
        places: places ?? DEFAULT_PLACES[ticket.type_billet as keyof typeof DEFAULT_PLACES] ?? 1,
      };
    },
    [t, types],
  );

  const show = useCallback((next: Result) => {
    setResult(next);
    if (next.kind !== "idle") requestAnimationFrame(() => resultArea.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
    if (next.kind !== "idle" && next.kind !== "busy") navigator.vibrate?.(next.kind === "success" ? 120 : [120, 80, 120]);
  }, []);

  /** Enregistre le passage : c'est le serveur qui décide. */
  const validate = useCallback(
    async (target: TicketDetails) => {
      if (locked.current) return;
      locked.current = true;
      show({ kind: "busy" });
      try {
        const response = await scanTicket(target.ticket.id);
        if (response.resultat === "ACCEPTE") show({ kind: "success", details: target, at: response.date_heure_scan });
        else if (response.resultat === "DEJA_UTILISE") show({ kind: "used", details: target, at: response.billet.date_utilisation });
        else show({ kind: response.resultat === "EXPIRE" ? "expired" : "inactive", details: target });
        await reload();
      } catch (error) {
        const { status } = parseApiError(error);
        if (status === 401) toLogin();
        else show({ kind: "failed", forbidden: status === 403 });
      } finally {
        locked.current = false;
      }
    },
    [reload, show, toLogin],
  );

  /** QR code lu (caméra, photo ou douchette) : retrouve le billet puis le contrôle. */
  const handleCode = useCallback(
    async (code: string) => {
      if (!mission || !event || closed || locked.current) return;
      locked.current = true;
      show({ kind: "busy" });
      const find = (data: Mission) => data.tickets.find((ticket) => ticket.code_unique === code);
      let data = mission;
      let ticket = find(data);
      // Billet généré après l'ouverture de la page : on recharge avant de refuser.
      if (!ticket) {
        const fresh = await reload();
        if (!fresh) {
          locked.current = false;
          return show({ kind: "failed", forbidden: false });
        }
        data = fresh;
        ticket = find(data);
      }
      locked.current = false;
      if (!ticket) return show({ kind: "invalid" });
      // Un billet d'un autre événement ne doit surtout pas être consommé ici.
      const eventId = ticket.invitation?.evenement_id;
      if (eventId !== event.id) return show({ kind: "other", event: data.events.find((e) => e.id === eventId)?.nom ?? "—" });
      await validate(details(ticket, data.guests));
    },
    [mission, event, closed, reload, show, validate, details],
  );

  const onScannerCode = useCallback(
    (code: string, source: "camera" | "photo") => {
      if (source === "camera") {
        const now = Date.now();
        const repeated = seen.current.code === code && now - seen.current.at < 4000;
        seen.current = { code, at: now };
        if (repeated) return;
      }
      void handleCode(code);
    },
    [handleCode],
  );

  // La recherche n'enregistre rien : l'agent vérifie d'abord l'identité.
  const inspect = (found: TicketDetails) => {
    const { statut, date_utilisation } = found.ticket;
    if (statut === "UTILISE") show({ kind: "used", details: found, at: date_utilisation });
    else if (statut !== "VALIDE") show({ kind: statut === "EXPIRE" ? "expired" : "inactive", details: found });
    else show({ kind: "verify", details: found });
  };

  async function search(submit: FormEvent) {
    submit.preventDefault();
    const text = query.trim();
    if (!mission || !event || closed || locked.current || text.length < 2) return;
    // Identifiant complet (douchette USB) : même traitement qu'une lecture caméra.
    if (/^[0-9a-f-]{36}$/i.test(text)) return void handleCode(text.toLowerCase());
    show({ kind: "busy" });
    const data = (await reload()) ?? mission;
    const needle = normalise(text);
    const matches = data.tickets
      .filter((ticket) => ticket.invitation?.evenement_id === event.id)
      .map((ticket) => details(ticket, data.guests))
      .filter((d) => normalise(d.guest).includes(needle) || normalise(d.code).includes(needle));
    if (matches.length === 0) show({ kind: "noMatch", query: text });
    else if (matches.length === 1) inspect(matches[0]);
    else show({ kind: "choose", matches });
  }

  function reset() {
    setQuery("");
    seen.current = { ...seen.current, at: Date.now() };
    show({ kind: "idle" });
  }

  async function signOut() {
    setLeaving(true);
    try {
      await logout();
    } finally {
      toLogin();
    }
  }

  const start = event ? parseEventDate(event.date_debut) : null;
  const when = event && start
    ? `${start.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })} • ${start.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })} — ${event.lieu}`
    : "";

  const eventBlock = event && (
    <div className="flex min-w-0 flex-col">
      <h1 className="font-display text-title-lg break-words">{event.nom}</h1>
      <p className="font-body text-body-sm text-lavender">{when}</p>
      {mission!.events.length > 1 && (
        <select aria-label={t.chooseEvent} value={event.id} onChange={(e) => { setChosen(Number(e.target.value)); reset(); }} className="mt-2 max-w-full cursor-pointer rounded-full border border-outline-dark bg-surface-card-dark px-3 py-1.5 font-label text-label-sm text-pure-white">
          {mission!.events.map((e) => <option key={e.id} value={e.id}>{e.nom}</option>)}
        </select>
      )}
    </div>
  );

  const stats = [
    { label: t.checked, short: t.checkedShort, value: scans.length, icon: <QrCode size={22} aria-hidden="true" />, tone: "", chip: "bg-surface-lavender text-primary-purple" },
    { label: t.allowed, short: t.allowedShort, value: allowed, icon: <CircleCheck size={22} aria-hidden="true" />, tone: "text-primary-purple", chip: "bg-success/15 text-on-success" },
    { label: t.refused, short: t.refusedShort, value: scans.length - allowed, icon: <CircleX size={22} aria-hidden="true" />, tone: "text-error", chip: "bg-error/10 text-error" },
  ];

  return (
    <div className="flex flex-1 flex-col bg-light-lavender text-on-surface-light">
      <header className="border-b border-outline-dark bg-surface-dark px-gutter-md py-gutter-md text-pure-white sm:px-gutter-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex min-w-0 items-center gap-gutter-lg">
            <span className="inline-flex shrink-0 items-center gap-gutter-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-base bg-linear-to-br from-bright-violet to-primary-purple shadow-sm"><Gem size={20} aria-hidden="true" /></span>
              <span className="font-display text-headline-md tracking-wider">VELORA</span>
            </span>
            <div className="hidden items-center gap-gutter-lg lg:flex">
              <span className="h-8 w-px bg-outline-dark" />
              {eventBlock}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-gutter-md">
            <span className="hidden items-center gap-gutter-sm rounded-full border border-outline-dark bg-surface-card-dark py-1.5 pr-4 pl-1.5 lg:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-sm">{initialsOf(userName)}</span>
              <span className="font-label text-label-md">{userName}</span>
            </span>
            <button type="button" onClick={() => void signOut()} disabled={leaving} className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-full border border-outline-dark bg-surface-card-dark px-4 py-2.5 font-label text-label-md text-lavender hover:border-bright-violet hover:text-pure-white disabled:opacity-60">
              <LogOut size={18} aria-hidden="true" /> {t.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-gutter-md p-gutter-md sm:gap-gutter-lg sm:p-gutter-xl">
        {event && (
          <div className="flex flex-col gap-1 rounded-lg border border-outline-dark bg-linear-to-br from-very-dark-purple to-deep-aubergine bg-very-dark-purple p-gutter-md text-pure-white lg:hidden">
            <div className="flex flex-wrap justify-between gap-gutter-sm font-label text-label-sm text-lavender">
              <span>{t.currentEvent}</span>
              <span>{fill(t.agent, { name: userName })}</span>
            </div>
            {eventBlock}
          </div>
        )}

        {failed && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md font-body text-body-sm text-error">
            {t.loadError}
            <button type="button" onClick={() => void reload()} className="cursor-pointer rounded-full border border-error/40 px-4 py-2 font-label text-label-md">{t.retry}</button>
          </div>
        )}
        {!mission && !failed && <p role="status" className="font-body text-body-md text-muted-light">{t.loading}</p>}
        {mission && !event && (
          <section className={`${box} flex flex-col items-center gap-gutter-md p-gutter-xl text-center`}>
            <h1 className="font-headline text-headline-md">{t.noMission}</h1>
            <p className="font-body text-body-md text-muted-light">{t.noMissionHint}</p>
            <button type="button" onClick={() => void reload()} className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-full border border-primary-purple px-gutter-md py-2.5 font-label text-label-md text-primary-purple">
              <RefreshCw size={16} aria-hidden="true" /> {t.retry}
            </button>
          </section>
        )}

        {event && (
          <>
            {closed && <p role="alert" className="rounded-base border border-error/40 bg-error/10 p-gutter-md font-body text-body-sm text-error">{t.closed}</p>}

            <section aria-label={t.stats} className="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md">
              {stats.map((stat) => (
                <article key={stat.label} className={`${box} flex items-center justify-center gap-gutter-sm px-2 py-3 text-center sm:justify-between sm:px-gutter-lg sm:py-gutter-md sm:text-left`}>
                  <div className="flex flex-col-reverse sm:flex-col">
                    <span className="hidden font-label text-label-md text-muted-light sm:block">{stat.label}</span>
                    <span className="font-label text-label-sm text-muted-light sm:hidden">{stat.short}</span>
                    <span className={`font-display text-headline-lg tabular-nums ${stat.tone}`}>{stat.value}</span>
                  </div>
                  <span className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-base sm:flex ${stat.chip}`}>{stat.icon}</span>
                </article>
              ))}
            </section>

            <section className="grid grid-cols-1 items-stretch gap-gutter-md sm:gap-gutter-lg lg:grid-cols-2">
              <div className={`${box} flex flex-col justify-between gap-gutter-lg p-gutter-md sm:p-gutter-lg`}>
                <QrScanner t={t} disabled={closed} paused={result.kind !== "idle"} onCode={onScannerCode} />
                <div className="flex flex-col gap-gutter-xs border-t border-outline-light pt-gutter-md">
                  <label htmlFor="manual-search" className="font-label text-label-md">{t.searchLabel}</label>
                  <form onSubmit={(e) => void search(e)} className="flex flex-col gap-gutter-sm sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light" aria-hidden="true" />
                      <input ref={searchInput} id="manual-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPlaceholder} autoComplete="off" disabled={closed} className={`${input} pl-11!`} />
                    </div>
                    <button type="submit" disabled={closed || query.trim().length < 2} className="shrink-0 cursor-pointer rounded-full bg-primary-purple px-gutter-lg py-3 font-label text-label-md text-on-primary hover:bg-vibrant-purple disabled:cursor-not-allowed disabled:opacity-60">{t.verify}</button>
                  </form>
                </div>
              </div>

              <div ref={resultArea} className={`${box} flex flex-col justify-between gap-gutter-md p-gutter-md sm:p-gutter-lg`}>
                <div className="flex flex-col gap-gutter-md">
                  <h2 className="font-headline text-headline-md">{t.resultTitle}</h2>
                  <div aria-live="assertive">
                    <ResultPanel t={t} locale={locale} result={result} eventName={event.nom} onPick={inspect} onAllow={(d) => void validate(d)} />
                  </div>
                </div>
                <button type="button" onClick={() => { reset(); searchInput.current?.focus({ preventScroll: true }); }} disabled={result.kind === "busy"} className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-xs rounded-full border border-primary-purple py-3.5 font-label text-label-lg text-primary-purple hover:bg-surface-lavender disabled:opacity-60">
                  <RefreshCw size={18} aria-hidden="true" /> {t.newCheck}
                </button>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
