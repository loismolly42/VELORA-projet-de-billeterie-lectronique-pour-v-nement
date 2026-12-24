import { ArrowRight, Calendar, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getPhase, parseEventDate } from "../dates";
import type { EventPhase, EventWithGuests } from "../types";

// L'API n'a pas encore d'image par événement : illustration choisie selon le type.
const IMAGES: Record<string, string> = {
  MARIAGE: "/images/landing/mariage.jpg",
  FIANCAILLES: "/images/landing/mariage.jpg",
  ANNIVERSAIRE: "/images/landing/anniversaire.jpg",
};
const DEFAULT_IMAGE = "/images/landing/soiree-privee.jpg";

export function eventImage(type: string): string {
  return IMAGES[type] ?? DEFAULT_IMAGE;
}

const BADGES: Record<EventPhase, string> = {
  ongoing: "bg-primary-purple text-pure-white",
  upcoming: "border border-outline-light bg-surface-lavender text-primary-purple",
  draft: "border border-outline-light bg-pure-white text-primary-purple",
  finished: "border border-outline-light bg-light-lavender text-muted-light",
  cancelled: "bg-error text-on-error",
};

export function EventCard({ event, lang, t }: { event: EventWithGuests; lang: Locale; t: Dictionary["organizer"] }) {
  const phase = getPhase(event);
  const date = parseEventDate(event.date_debut);
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const day = date.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  const time = date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const archived = phase === "finished" || phase === "cancelled";

  return (
    <article id={`event-${event.id}`} className="flex flex-col justify-between overflow-hidden rounded-lg border border-outline-light bg-pure-white shadow-sm">
      <div>
        <div className="relative h-44">
          <Image src={eventImage(event.type_evenement)} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover" />
          <span className={`absolute top-3 right-3 rounded-full px-3 py-1 font-label text-label-sm shadow-sm ${BADGES[phase]}`}>
            {t.phases[phase]}
          </span>
        </div>
        <div className="flex flex-col gap-gutter-sm p-gutter-lg">
          <span className="font-label text-label-sm text-vibrant-purple">
            {t.types[event.type_evenement as keyof typeof t.types] ?? event.type_evenement}
          </span>
          <h3 className="font-headline text-headline-md break-words">{event.nom}</h3>
          <div className="flex flex-col gap-1 font-body text-body-sm text-muted-light">
            <span className="inline-flex items-center gap-gutter-xs">
              <Calendar size={16} className="shrink-0 text-primary-purple" aria-hidden="true" /> {day} • {time}
            </span>
            <span className="inline-flex items-center gap-gutter-xs">
              <MapPin size={16} className="shrink-0 text-primary-purple" aria-hidden="true" /> {event.lieu}
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-gutter-sm border-t border-outline-light pt-gutter-sm">
            <div>
              <dt className="font-label text-label-sm text-muted-light">{t.guests}</dt>
              <dd className="font-title text-title-lg tabular-nums">{event.guestCount}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-muted-light">{t.confirmations}</dt>
              <dd className="font-title text-title-lg text-primary-purple" title={t.rsvpUnavailable}>—</dd>
            </div>
          </dl>
        </div>
      </div>
      <footer className="px-gutter-lg pb-gutter-lg">
        <Link
          href={withLocale(lang, `/espace/evenements/${event.id}`)}
          className={`inline-flex w-full items-center justify-center gap-gutter-xs rounded-full px-gutter-md py-3 font-label text-label-md ${
            archived ? "border border-primary-purple text-primary-purple hover:bg-surface-lavender" : "bg-linear-to-r from-vibrant-purple to-primary-purple text-on-primary hover:opacity-95"
          }`}
        >
          {archived ? t.viewArchive : t.manage}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </footer>
    </article>
  );
}
