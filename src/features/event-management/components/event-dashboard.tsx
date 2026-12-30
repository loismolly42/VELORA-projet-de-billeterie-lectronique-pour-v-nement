"use client";

import { ArrowLeft, Calendar, MapPin, Palette, Pencil, ScanQrCode, Send, UserCheck, UserPlus, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { getPhase, parseEventDate } from "../dates";
import type { EventDashboardData } from "../types";
import { useEventData } from "../use-event-data";
import { CreateEventDialog } from "./create-event-dialog";
import { eventImage } from "./event-card";
import { card, Kpi, LoadState, outlineButton } from "./ui";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

const percent = (part: number, total: number) => (total ? Math.min(100, Math.round((part / total) * 1000) / 10) : 0);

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
  const state = useEventData(id, lang);
  const data = state.data;
  const [editing, setEditing] = useState(false);

  const event = data?.event;
  const phase = event ? getPhase(event) : null;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const actions = (
    <>
      <Link href={withLocale(lang, "/espace/dashboard")} className="inline-flex items-center gap-gutter-xs rounded-full px-2 py-2 font-label text-label-md text-primary-purple lg:hidden">
        <ArrowLeft size={18} aria-hidden="true" /> {d.globalView}
      </Link>
      <Link href={eventPath(lang, id, "invitations")} className={outlineButton}>
        <UserPlus size={18} aria-hidden="true" /> {d.manageGuests}
      </Link>
      <Link href={eventPath(lang, id, "tickets")} className={gradientButton}>
        <Palette size={18} aria-hidden="true" /> {d.customiseTicket}
      </Link>
    </>
  );

  function content(current: EventDashboardData) {
    const { guests, invitations, tickets, rights, activeAgents, scans } = current;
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
          <Kpi label={d.rsvp} icon={<UserCheck size={20} aria-hidden="true" />} value={(data?.invitations ?? []).filter((i) => i.reponse_rsvp === "CONFIRME").length} note={templateTexts(lang).library.answered.replace("{yes}", String((data?.invitations ?? []).filter((i) => i.reponse_rsvp === "CONFIRME").length)).replace("{no}", String((data?.invitations ?? []).filter((i) => i.reponse_rsvp === "DECLINE").length))} />
          <Kpi dark label={d.arrived} icon={<ScanQrCode size={20} aria-hidden="true" />} value={arrived} aside={`/ ${expected} ${d.expected}`} note={d.arrivedNote} />
        </section>

        <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-3">
          <Panel title={d.rsvpChart}>
            <p className="font-body text-body-sm text-muted-light">{d.rsvpEmpty}</p>
          </Panel>
          <Panel title={d.progress} hint={d.progressHint}>
            <Bar
              label={rights.quota_personnes ? `${d.guestsEntered} (${rights.personnes_utilisees} / ${rights.quota_personnes} ${d.quota})` : `${d.guestsEntered} (${guests.length})`}
              value={rights.quota_personnes ? percent(rights.personnes_utilisees, rights.quota_personnes) : guests.length ? 100 : 0}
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
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={event?.nom} active="overview" title={t.overview} actions={actions}>
      <LoadState state={state} t={t} />
      {data && content(data)}
      {editing && data && (
        <CreateEventDialog
          t={t}
          organisations={data.organisations}
          event={data.event}
          onClose={() => setEditing(false)}
          onCreated={() => { setEditing(false); void state.reload(); }}
        />
      )}
    </EventShell>
  );
}
