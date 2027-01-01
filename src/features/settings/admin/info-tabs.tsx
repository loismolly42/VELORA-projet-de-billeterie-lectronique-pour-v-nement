"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Gem } from "lucide-react";
import { field, ghostButton, medium } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import { getJournal, getRules } from "./data";
import { Card, Lines, Status, useLoad, type SettingsTexts } from "./shared";

// Couleurs déclarées dans globals.css : la pastille lit la même variable que l'interface.
const COLORS = [
  ["#160B25", "bg-very-dark-purple"], ["#291344", "bg-deep-aubergine"], ["#4C1D95", "bg-primary-purple"], ["#6D28D9", "bg-vibrant-purple"],
  ["#8B5CF6", "bg-bright-violet"], ["#C4B5FD", "bg-lavender"], ["#EDE9FE", "bg-light-lavender"], ["#FFFFFF", "bg-pure-white"],
] as const;
const IMAGES = ["/images/landing/mariage.jpg", "/images/landing/invitation-3d.jpg", "/images/auth/connexion-visuel.jpg"];

export function IdentityTab({ t }: { t: SettingsTexts }) {
  const i = t.identity;
  const logo = (dark: boolean) => (
    <figure className="flex flex-col gap-gutter-xs">
      <div className={`flex h-28 items-center justify-center gap-gutter-sm rounded-base border border-outline-light ${dark ? "bg-very-dark-purple text-pure-white" : "bg-pure-white text-very-dark-purple"}`}>
        <span className="flex h-9 w-9 items-center justify-center rounded-base bg-linear-to-br from-bright-violet to-primary-purple text-pure-white"><Gem size={18} aria-hidden="true" /></span>
        <span className="font-display text-headline-md tracking-wider">VELORA</span>
      </div>
      <figcaption className="font-label text-label-sm text-muted-light">{dark ? i.dark : i.light}</figcaption>
    </figure>
  );

  return (
    <Card title={i.title} hint={i.hint}>
      <div className="grid gap-gutter-md sm:grid-cols-2">{logo(true)}{logo(false)}</div>
      <h3 className="font-label text-label-md">{i.colors}</h3>
      <ul className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-4">
        {COLORS.map(([hex, color]) => (
          <li key={hex} className="flex items-center gap-gutter-sm">
            <span aria-hidden="true" className={`h-9 w-9 shrink-0 rounded-base border border-outline-light ${color}`} />
            <span className="font-mono text-mono-sm">{hex}</span>
          </li>
        ))}
      </ul>
      <h3 className="font-label text-label-md">{i.images}</h3>
      <ul className="grid gap-gutter-sm sm:grid-cols-3">
        {IMAGES.map((src) => (
          <li key={src} className="flex min-w-0 flex-col gap-1">
            <span className="relative block h-32 overflow-hidden rounded-base border border-outline-light">
              <Image src={src} alt="" fill sizes="(min-width: 640px) 260px, 100vw" className="object-cover" />
            </span>
            <span className="font-mono text-mono-sm break-all text-muted-light">{src.split("/").pop()}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function RulesTab({ t }: { t: SettingsTexts }) {
  const r = t.rules;
  const { data, failed, reload } = useLoad(getRules);
  const n = (text: string, value: number) => text.replace("{n}", String(value));

  return (
    <>
      <Status failed={failed} ready={Boolean(data)} onRetry={reload} t={t} />
      {data && (
        <>
          <Card title={r.events} hint={r.hint}>
            <Lines rows={[
              [r.paid, r.paidValue],
              [r.standard, n(r.people, data.places_par_type.STANDARD)],
              [r.couple, n(r.people, data.places_par_type.COUPLE)],
              [r.family, n(r.people, data.places_par_type.FAMILLE)],
              [r.maximum, n(r.people, data.places_maximum)],
              [r.ticket, r.ticketValue],
              [r.cancelled, r.cancelledValue],
              [r.expired, r.expiredValue],
              [r.rsvp, r.rsvpValue],
            ]} />
          </Card>
          <Card title={r.limits}>
            <Lines rows={[
              [r.password, n(r.characters, data.mot_de_passe_minimum)],
              [r.login, n(r.perMinute, data.connexions_par_minute)],
              [r.register, n(r.perMinute, data.inscriptions_par_minute)],
              [r.publicInvitation, n(r.perMinute, data.invitation_publique_par_minute)],
              [r.archive, n(r.megabytes, data.modele_archive_max_mo)],
              [r.unzipped, n(r.megabytes, data.modele_decompresse_max_mo)],
              [r.files, String(data.modele_fichiers_max)],
            ]} />
          </Card>
        </>
      )}
    </>
  );
}

export function JournalTab({ lang, t }: { lang: Locale; t: SettingsTexts }) {
  const j = t.journal;
  const [page, setPage] = useState(1);
  const [module, setModule] = useState("");
  const load = useCallback(() => getJournal(page, module), [page, module]);
  const { data, failed, reload } = useLoad(load);
  // Une page devenue vide après un filtrage revient à la dernière existante.
  useEffect(() => {
    if (data && page > data.meta.last_page) void Promise.resolve().then(() => setPage(data.meta.last_page));
  }, [data, page]);
  const moment = (value: string) => new Date(value).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const name = (table: Record<string, string>, code: string) => table[code] ?? code;

  return (
    <Card title={j.title} hint={j.hint}>
      <label className="flex max-w-xs flex-col gap-1 font-label text-label-md">
        {j.filter}
        <select value={module} onChange={(event) => { setModule(event.target.value); setPage(1); }} className={field}>
          <option value="">{j.all}</option>
          {Object.entries(j.modules).map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        </select>
      </label>
      <Status failed={failed} ready={Boolean(data)} onRetry={reload} t={t} />
      {data && data.data.length === 0 && <p className="font-body text-body-sm text-muted-light">{j.empty}</p>}
      {data && data.data.length > 0 && (
        <>
          <table className="w-full table-fixed font-body text-body-sm">
            <thead className="hidden border-b border-outline-light text-left font-label text-label-md md:table-header-group">
              <tr>{[j.date, j.admin, j.action, j.element].map((head, i) => <th key={head} scope="col" className={`py-gutter-xs pr-gutter-sm ${i === 3 ? "w-[45%]" : ""}`}>{head}</th>)}</tr>
            </thead>
            <tbody>
              {data.data.map((entry) => (
                <tr key={entry.id} className="block border-b border-outline-light py-gutter-sm last:border-0 md:table-row md:py-0">
                  <td className="block break-words md:table-cell md:py-gutter-sm md:pr-gutter-sm">{moment(entry.created_at)}</td>
                  <td className="block font-semibold break-words md:table-cell md:pr-gutter-sm">{entry.administrateur ?? "—"}</td>
                  <td className="block break-words md:table-cell md:pr-gutter-sm">{name(j.actions, entry.action)} · {name(j.modules, entry.module)}</td>
                  <td className="block break-words text-muted-light md:table-cell">{entry.description ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <nav aria-label={j.pages} className="flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm">
            <span>{j.page.replace("{page}", String(data.meta.current_page)).replace("{total}", String(data.meta.last_page)).replace("{n}", String(data.meta.total))}</span>
            <span className="flex gap-gutter-xs">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${ghostButton} ${medium}`}>{j.previous}</button>
              <button type="button" disabled={page >= data.meta.last_page} onClick={() => setPage(page + 1)} className={`${ghostButton} ${medium}`}>{j.next}</button>
            </span>
          </nav>
        </>
      )}
    </Card>
  );
}
