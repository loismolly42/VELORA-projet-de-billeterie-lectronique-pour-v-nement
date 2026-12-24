"use client";

import { ArrowLeftRight, CalendarDays, Plus, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { OrganizerShell } from "@/components/organizer/organizer-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { getOverview } from "../api";
import { getPhase } from "../dates";
import { CreateEventDialog } from "./create-event-dialog";
import { EventCard } from "./event-card";

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  logout: { label: string; pending: string };
  userName: string;
};

type Data = Awaited<ReturnType<typeof getOverview>>;

export function OrganizerOverview({ lang, t, logout, userName }: Props) {
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = useCallback(
    () =>
      getOverview().then(
        (result) => {
          setData(result);
          setFailed(false);
        },
        (error) => {
          if (parseApiError(error).status === 401) router.replace(withLocale(lang, routes.login));
          else setFailed(true);
        },
      ),
    [lang, router],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const events = data?.events ?? [];
  const phases = events.map((event) => getPhase(event));
  const count = (phase: string) => phases.filter((p) => p === phase).length;
  const totalGuests = events.reduce((sum, event) => sum + event.guestCount, 0);
  const card = "flex items-center justify-between gap-gutter-md rounded-lg border p-gutter-lg shadow-sm";
  const iconBox = "flex h-12 w-12 shrink-0 items-center justify-center rounded-md";
  const figure = "font-display text-display-lg-mobile tabular-nums lg:text-display-lg";

  return (
    <OrganizerShell lang={lang} t={t} logout={logout} userName={userName} events={events}
      active="overview"
      onCreate={() => data && setCreating(true)}
      title={t.title}
      subtitle={t.subtitle}
      actions={
        <>
          {events[0] && (
            <Link href={withLocale(lang, `/espace/evenements/${events[0].id}`)} className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-light bg-surface-lavender/60 px-3.5 py-2 font-label text-label-md text-primary-purple hover:bg-surface-lavender">
              <ArrowLeftRight size={18} aria-hidden="true" /> {t.singleEventMode}
            </Link>
          )}
          <button type="button" onClick={() => data && setCreating(true)} className={gradientButton}>
            <Plus size={18} aria-hidden="true" /> {t.newEvent}
          </button>
        </>
      }
    >
      {failed && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
          <span className="font-body text-body-sm">{t.loadError}</span>
          <button type="button" onClick={() => void load()} className="cursor-pointer rounded-full border border-error/40 px-4 py-2 font-label text-label-md">{t.retry}</button>
        </div>
      )}

      {!data && !failed && <p role="status" className="font-body text-body-md text-muted-light">{t.loading}</p>}

      {data && (
        <>
          <section aria-label={t.stats.label} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-3">
            <article className={`${card} border-outline-light bg-pure-white`}>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-muted-light">{t.stats.events}</span>
                <span className={figure}>{events.length}</span>
                <span className="font-body text-body-sm text-primary-purple">
                  {count("upcoming")} {t.stats.upcoming} • {count("ongoing")} {t.stats.ongoing} • {count("finished")} {t.stats.finished}
                  {count("draft") > 0 && ` • ${count("draft")} ${t.stats.draft}`}
                </span>
              </div>
              <span className={`${iconBox} bg-surface-lavender text-primary-purple`}><CalendarDays size={24} aria-hidden="true" /></span>
            </article>
            <article className={`${card} border-outline-light bg-pure-white`}>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-muted-light">{t.stats.guests}</span>
                <span className={figure}>{totalGuests}</span>
                <span className="font-body text-body-sm text-muted-light">{t.stats.allEvents}</span>
              </div>
              <span className={`${iconBox} bg-surface-lavender text-primary-purple`}><Users size={24} aria-hidden="true" /></span>
            </article>
            <article className={`${card} border-outline-dark bg-linear-to-br from-very-dark-purple to-deep-aubergine text-pure-white sm:col-span-2 xl:col-span-1`}>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-lavender">{t.stats.rsvp}</span>
                <span className={figure}>—</span>
                <span className="font-body text-body-sm text-lavender">{t.rsvpUnavailable}</span>
              </div>
              <span className={`${iconBox} border border-outline-dark bg-surface-card-dark text-lavender`}><UserCheck size={24} aria-hidden="true" /></span>
            </article>
          </section>

          <section className="flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md">{t.myEvents}</h2>
              <p className="font-body text-body-sm text-muted-light">{t.myEventsHint}</p>
            </div>
            {events.length === 0 ? (
              <div className="flex flex-col items-center gap-gutter-md rounded-lg border border-dashed border-outline-light bg-pure-white p-gutter-2xl text-center">
                <p className="font-body text-body-md text-muted-light">{t.empty}</p>
                <button type="button" onClick={() => setCreating(true)} className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-3 font-label text-label-md text-on-primary">
                  <Plus size={18} aria-hidden="true" /> {t.createEvent}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => <EventCard key={event.id} event={event} lang={lang} t={t} />)}
              </div>
            )}
          </section>
        </>
      )}

      {creating && data && (
        <CreateEventDialog
          t={t}
          organisations={data.organisations}
          onClose={() => { setCreating(false); void load(); }}
          onCreated={() => { setCreating(false); void load(); }}
        />
      )}
    </OrganizerShell>
  );
}
