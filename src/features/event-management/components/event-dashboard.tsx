"use client";

import {
  ArrowLeft, Calendar, IdCard, LayoutDashboard, Mail, MapPin, Package, Palette, Pencil, Plus,
  QrCode, ScanQrCode, Send, Settings, UserCheck, UserPlus, Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { gradientButton, initialsOf, navActive, navDisabled, ShellFrame } from "@/components/organizer/shell-frame";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { getEventDashboard } from "../api";
import { getPhase, parseEventDate } from "../dates";
import type { EventDashboardData } from "../types";
import { CreateEventDialog } from "./create-event-dialog";
import { eventImage } from "./event-card";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

const card = "rounded-lg border border-outline-light bg-pure-white p-gutter-lg shadow-sm flex flex-col gap-gutter-md";
const figure = "font-display text-display-lg-mobile tabular-nums lg:text-display-lg";
const percent = (part: number, total: number) => (total ? Math.min(100, Math.round((part / total) * 1000) / 10) : 0);

function Kpi({ label, icon, value, aside, note, dark }: { label: string; icon: ReactNode; value: ReactNode; aside?: string; note: string; dark?: boolean }) {
  return (
    <article className={dark ? "flex flex-col gap-gutter-sm rounded-lg border border-outline-dark bg-linear-to-br from-very-dark-purple to-deep-aubergine p-gutter-lg text-pure-white shadow-sm" : `${card} gap-gutter-sm!`}>
      <div className={`flex items-center justify-between gap-gutter-sm ${dark ? "text-lavender" : "text-muted-light"}`}>
        <span className="font-label text-label-md">{label}</span>
        <span className={dark ? "" : "text-primary-purple"}>{icon}</span>
      </div>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span className={figure}>{value}</span>
        {aside && <span className={`font-label text-label-md tabular-nums ${dark ? "text-lavender" : "text-vibrant-purple"}`}>{aside}</span>}
      </div>
      <span className={`font-body text-body-sm ${dark ? "text-lavender" : "text-muted-light"}`}>{note}</span>
    </article>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-gutter-sm font-label text-label-sm">
        <span>{label}</span>
        <span className="shrink-0 whitespace-nowrap text-primary-purple tabular-nums">{value} %</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-surface-lavender">
        <div className="h-full rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Panel({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <article className={card}>
      <div>
        <h3 className="font-headline text-headline-md">{title}</h3>
        {hint && <p className="font-body text-body-sm text-muted-light">{hint}</p>}
      </div>
      {children}
    </article>
  );
}

// Tableau de bord d'un événement (maquette « VeloraEventDashboard »).
export function EventDashboard({ id, lang, t, userName }: Props) {
  const d = t.dashboard;
  const router = useRouter();
  const [data, setData] = useState<EventDashboardData | null>(null);
  const [error, setError] = useState<"load" | "missing" | null>(null);
  const [editing, setEditing] = useState(false);

  const load = useCallback(
    () =>
      getEventDashboard(id).then(
        (result) => { setData(result); setError(null); },
        (cause) => {
          const { status } = parseApiError(cause);
          if (status === 401) router.replace(withLocale(lang, routes.login));
          else setError(status === 403 || status === 404 ? "missing" : "load");
        },
      ),
    [id, lang, router],
  );

  useEffect(() => { void load(); }, [load]);

  const event = data?.event;
  const phase = event ? getPhase(event) : null;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const sidebarItems = [
    [d.nav.invitations, Mail],
    [d.nav.tickets, QrCode],
    [d.nav.agents, IdCard],
    [d.nav.access, ScanQrCode],
    [d.nav.orders, Package],
    [d.nav.settings, Settings],
  ] as const;

  const sidebar = (
    <>
      <div className="flex flex-col gap-1 rounded-base border border-outline-dark bg-surface-card-dark p-3">
        <span className="font-label text-label-sm text-lavender">{d.activeEvent}</span>
        <span className="truncate font-title text-title-md">{event?.nom ?? "…"}</span>
      </div>
      <nav aria-label={d.nav.label} className="flex flex-col gap-gutter-xs">
        <span aria-current="page" className={navActive}><LayoutDashboard size={18} aria-hidden="true" /> {t.overview}</span>
        {sidebarItems.map(([label, Icon]) => (
          <button key={label} type="button" disabled title={t.soon} className={navDisabled}>
            <Icon size={18} aria-hidden="true" /> {label}
          </button>
        ))}
      </nav>
      <Link href={withLocale(lang, "/espace/dashboard")} className={gradientButton}>
        <Plus size={18} aria-hidden="true" /> {d.createAnother}
      </Link>
    </>
  );

  const footer = (
    <div className="flex items-center gap-gutter-sm">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-label text-label-md">{initialsOf(userName)}</span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-label text-label-md">{userName}</span>
        <span className="font-label text-label-sm text-lavender">{t.role}</span>
      </span>
    </div>
  );

  const badge = (
    <Link href={withLocale(lang, "/espace/dashboard")} className="rounded-full border border-outline-dark bg-surface-card-dark px-2.5 py-1 font-label text-label-sm text-lavender hover:text-pure-white">
      {d.globalView}
    </Link>
  );

  const actions = (
    <>
      <Link href={withLocale(lang, "/espace/dashboard")} className="inline-flex items-center gap-gutter-xs rounded-full px-2 py-2 font-label text-label-md text-primary-purple lg:hidden">
        <ArrowLeft size={18} aria-hidden="true" /> {d.globalView}
      </Link>
      <button type="button" disabled title={t.soon} className="inline-flex cursor-not-allowed items-center gap-gutter-xs rounded-full border border-primary-purple px-gutter-md py-2.5 font-label text-label-md text-primary-purple opacity-60">
        <UserPlus size={18} aria-hidden="true" /> {d.manageGuests}
      </button>
      <button type="button" disabled title={t.soon} className={gradientButton}>
        <Palette size={18} aria-hidden="true" /> {d.customiseTicket}
      </button>
    </>
  );

  function content(current: EventDashboardData) {
    const { guests, invitations, tickets, orderedQuota, activeAgents, scans } = current;
    const sent = invitations.filter((i) => i.date_envoi).length;
    const expected = tickets.filter((ticket) => ticket.statut === "VALIDE" || ticket.statut === "UTILISE").length;
    const arrived = tickets.filter((ticket) => ticket.statut === "UTILISE").length;
    const duplicates = scans.filter((scan) => scan.resultat === "DEJA_UTILISE").length;
    const guestsWithTicket = new Set(tickets.map((ticket) => ticket.invite_id).filter(Boolean)).size;
    const start = parseEventDate(current.event.date_debut);
    const when = `${start.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} • ${start.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`;

    // Nom de l'invité d'un billet, pour le journal des entrées.
    const holder = (ticketId: number | null) => {
      const guestId = tickets.find((ticket) => ticket.id === ticketId)?.invite_id;
      const guest = guests.find((g) => g.id === guestId);
      return guest ? [guest.prenom, guest.nom].filter(Boolean).join(" ") : null;
    };

    return (
      <>
        <section className="flex flex-col justify-between gap-gutter-lg rounded-lg border border-outline-dark bg-linear-to-r from-very-dark-purple via-deep-aubergine to-primary-purple/60 bg-very-dark-purple p-gutter-lg text-pure-white shadow-lg sm:p-gutter-xl lg:flex-row lg:items-center">
          <div className="flex flex-col items-start gap-gutter-lg sm:flex-row sm:items-center">
            <Image src={eventImage(current.event.type_evenement)} alt="" width={80} height={80} className="h-20 w-20 shrink-0 rounded-md border border-outline-dark object-cover" />
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="rounded-full border border-bright-violet/40 bg-primary-purple px-3 py-1 font-label text-label-sm">
                  {t.types[current.event.type_evenement as keyof typeof t.types] ?? current.event.type_evenement}
                </span>
                <span className="rounded-full border border-outline-dark bg-surface-card-dark px-3 py-1 font-label text-label-sm text-lavender">
                  {d.status} : {phase && t.phases[phase]}
                </span>
              </div>
              <h2 className="font-display text-headline-lg-mobile break-words lg:text-headline-lg">{current.event.nom}</h2>
              <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-lavender">
                <span className="inline-flex items-center gap-gutter-xs"><Calendar size={16} aria-hidden="true" /> {when}</span>
                <span className="inline-flex items-center gap-gutter-xs"><MapPin size={16} aria-hidden="true" /> {current.event.lieu}</span>
              </div>
            </div>
          </div>
          <button type="button" onClick={() => setEditing(true)} className="inline-flex shrink-0 cursor-pointer items-center gap-gutter-xs self-start rounded-full border border-lavender/40 bg-surface-card-dark px-gutter-md py-2.5 font-label text-label-md hover:bg-surface-dark-elevated lg:self-center">
            <Pencil size={16} aria-hidden="true" /> {d.edit}
          </button>
        </section>

        <section aria-label={d.kpiLabel} className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 xl:grid-cols-4">
          <Kpi label={d.guests} icon={<Users size={20} aria-hidden="true" />} value={guests.length} note={d.guestsNote} />
          <Kpi label={d.invitations} icon={<Send size={20} aria-hidden="true" />} value={invitations.length} aside={`• ${sent} ${d.sent}`} note={`${invitations.length - sent} ${d.pending}`} />
          <Kpi label={d.rsvp} icon={<UserCheck size={20} aria-hidden="true" />} value="—" note={t.rsvpUnavailable} />
          <Kpi dark label={d.arrived} icon={<ScanQrCode size={20} aria-hidden="true" />} value={arrived} aside={`/ ${expected} ${d.expected}`} note={d.arrivedNote} />
        </section>

        <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-3">
          <Panel title={d.rsvpChart}>
            <p className="font-body text-body-sm text-muted-light">{d.rsvpEmpty}</p>
          </Panel>
          <Panel title={d.progress} hint={d.progressHint}>
            <Bar
              label={orderedQuota ? `${d.guestsEntered} (${guests.length} / ${orderedQuota} ${d.quota})` : `${d.guestsEntered} (${guests.length})`}
              value={orderedQuota ? percent(guests.length, orderedQuota) : guests.length ? 100 : 0}
            />
            <Bar label={`${d.ticketsGenerated} (${tickets.length})`} value={percent(guestsWithTicket, guests.length)} />
            <Bar label={`${d.invitationsSent} (${sent})`} value={percent(sent, invitations.length)} />
          </Panel>
          <Panel title={d.accessTitle} hint={d.accessHint}>
            <div className="flex items-center gap-gutter-lg">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(var(--color-primary-purple) ${percent(arrived, expected)}%, var(--color-surface-lavender) 0)` }}>
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-pure-white font-title text-title-md text-primary-purple tabular-nums">{percent(arrived, expected)}%</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md tabular-nums">{arrived} / {expected} {d.entries}</span>
                <span className="font-body text-body-sm text-muted-light">{activeAgents} {d.activeAgents} • {duplicates} {d.duplicates}</span>
              </div>
            </div>
          </Panel>
        </section>

        <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
          <Panel title={d.latestRsvp}>
            <p className="font-body text-body-sm text-muted-light">{d.rsvpEmpty}</p>
          </Panel>
          <Panel title={d.activity}>
            {scans.length === 0 ? (
              <p className="font-body text-body-sm text-muted-light">{d.noActivity}</p>
            ) : (
              <ul className="flex flex-col gap-gutter-md">
                {scans.slice(0, 5).map((scan) => (
                  <li key={scan.id} className="flex items-start gap-gutter-sm">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-lavender text-primary-purple"><ScanQrCode size={16} aria-hidden="true" /></span>
                    <div>
                      <p className="font-body text-body-md">
                        {d.results[scan.resultat as keyof typeof d.results] ?? scan.resultat}
                        {holder(scan.billet_id) && <> — <strong>{holder(scan.billet_id)}</strong></>}
                      </p>
                      {/* Horodatage serveur (UTC) : converti en heure locale. */}
                      <span className="font-label text-label-sm text-muted-light">{new Date(scan.date_heure_scan).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </section>
      </>
    );
  }

  return (
    <ShellFrame lang={lang} t={t} badge={badge} sidebar={sidebar} footer={footer} eyebrow={d.eyebrow} title={t.overview} actions={actions}>
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
          <span className="font-body text-body-sm">{error === "missing" ? d.missing : d.loadError}</span>
          {error === "load" && <button type="button" onClick={() => void load()} className="cursor-pointer rounded-full border border-error/40 px-4 py-2 font-label text-label-md">{t.retry}</button>}
        </div>
      )}
      {!data && !error && <p role="status" className="font-body text-body-md text-muted-light">{d.loading}</p>}
      {data && content(data)}
      {editing && data && (
        <CreateEventDialog
          t={t}
          organisations={data.organisations}
          event={data.event}
          onClose={() => setEditing(false)}
          onCreated={() => { setEditing(false); void load(); }}
        />
      )}
    </ShellFrame>
  );
}
