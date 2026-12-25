"use client";

import { ArrowRight, Hourglass, Palette, QrCode, Save, Search, Sparkles, Ticket as TicketIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { updateInvitation } from "@/features/event-management/api";
import {
  Badge, card, fill, Field, input, Kpi, KpiRow, LoadState, Modal, Notice, outlineButton, panel, SectionTitle, smallButton,
} from "@/features/event-management/components/ui";
import { currentDesign, guestName, guestRows, shortCode, type GuestRow } from "@/features/event-management/tickets";
import type { TicketDesign } from "@/features/event-management/types";
import { useEventData } from "@/features/event-management/use-event-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { downloadTicket } from "../qr";
import { GenerateDialog } from "./generate-dialog";
import { TicketQr } from "./ticket-qr";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

const THEMES = [
  { id: "imperial", category: "MARIAGE", image: "/images/landing/mariage.jpg" },
  { id: "nocturne", category: "ANNIVERSAIRE", image: "/images/landing/anniversaire.jpg" },
  { id: "lounge", category: "SOIREE_PRIVEE", image: "/images/landing/soiree-privee.jpg" },
] as const;

export function TicketsScreen({ id, lang, t, userName }: Props) {
  const s = t.screens.tickets;
  const c = t.screens.common;
  const state = useEventData(id, lang);
  const data = state.data;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const [draft, setDraft] = useState<TicketDesign | null>(null);
  const [category, setCategory] = useState<keyof typeof s.categories>("all");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState<GuestRow | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);

  const design = data ? (draft ?? currentDesign(data, locale)) : null;
  const theme = THEMES.find((item) => item.id === design?.theme) ?? THEMES[0];
  const set = <K extends keyof TicketDesign>(key: K, value: TicketDesign[K]) => design && setDraft({ ...design, [key]: value });

  const rows = data ? guestRows(data) : [];
  const without = rows.filter((row) => !row.ticket).map((row) => row.guest);
  const guestById = new Map(rows.map((row) => [row.guest.id, row]));
  const tickets = data?.tickets ?? [];
  const active = tickets.filter((ticket) => ticket.statut === "VALIDE").length;
  const used = tickets.filter((ticket) => ticket.statut === "UTILISE").length;

  const holder = (ticketId: number) => {
    const ticket = tickets.find((item) => item.id === ticketId)!;
    const row = ticket.invite_id ? guestById.get(ticket.invite_id) : undefined;
    return { ticket, row, name: row ? guestName(row.guest) : "—" };
  };
  const needle = query.trim().toLowerCase();
  const filtered = tickets
    .map((ticket) => holder(ticket.id))
    .filter(({ ticket, name }) => (!needle || `${name} ${shortCode(ticket)}`.toLowerCase().includes(needle)) && (!status || ticket.statut === status));
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * 10, current * 10);

  const lastCheck = (ticketId: number) => {
    const scan = data?.scans.find((item) => item.billet_id === ticketId);
    const at = scan?.date_heure_scan ?? tickets.find((item) => item.id === ticketId)?.date_utilisation;
    if (!at) return s.waiting;
    const when = new Date(at).toLocaleString(locale, { dateStyle: "short", timeStyle: "short" });
    return scan?.appareil ? `${scan.appareil} • ${when}` : when;
  };

  async function saveDesign() {
    if (!data || !design) return;
    if (!data.invitations.length) return setNotice({ message: s.savedLater });
    setSaving(true);
    let failed = 0;
    // Le design est recopié sur chaque invitation, par petits lots.
    for (let i = 0; i < data.invitations.length; i += 4) {
      const results = await Promise.allSettled(
        data.invitations.slice(i, i + 4).map((invitation) =>
          updateInvitation(invitation.id, { personnalisation: { ...invitation.personnalisation, ...design } })),
      );
      failed += results.filter((result) => result.status === "rejected").length;
    }
    await state.reload();
    setSaving(false);
    if (!failed) setDraft(null);
    setNotice(failed ? { message: c.error, error: true } : { message: fill(s.saved, { n: data.invitations.length }) });
  }

  async function done(message: string, failed: number) {
    setGenerating(false);
    await state.reload();
    setNotice({ message, error: failed > 0 });
  }

  const statusBadge = (value: string) => {
    const label = s.status[value as keyof typeof s.status] ?? s.status.OTHER;
    return <Badge tone={value === "UTILISE" ? "solid" : value === "VALIDE" ? "soft" : "error"}>{label}</Badge>;
  };

  const actions = data && (
    <>
      <button type="button" onClick={() => void saveDesign()} disabled={saving} className={outlineButton}>
        <Save size={18} aria-hidden="true" /> {saving ? c.saving : s.saveDesign}
      </button>
      <button type="button" onClick={() => setGenerating(true)} disabled={!without.length} className={gradientButton}>
        <Sparkles size={18} aria-hidden="true" /> {fill(s.generate, { n: without.length })}
      </button>
    </>
  );

  const ticketCard = (row: GuestRow | null, ticketCode: string | null, content: string) => design && (
    <div className="flex w-full max-w-sm flex-col gap-gutter-md rounded-lg border-4 border-outline-dark bg-very-dark-purple p-gutter-md text-pure-white shadow-2xl">
      <div className="relative h-44 overflow-hidden rounded-md border border-outline-dark">
        <Image src={theme.image} alt="" fill sizes="384px" className="object-cover" />
      </div>
      <div className="flex flex-col gap-gutter-xs px-2 text-center break-words">
        <span className="font-label text-label-sm text-lavender">{fill(s.ticketFor, { n: row?.places ?? 1 })}</span>
        <p className="font-display text-headline-md">{design.titre}</p>
        {design.message && <p className="font-body text-body-sm text-lavender">{design.message}</p>}
        <div className="flex flex-col pt-2 font-label text-label-sm">
          <span>{design.date_affichee}</span>
          <span className="text-lavender">{design.lieu_affiche}</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-gutter-md rounded-md border border-outline-dark bg-surface-card-dark p-gutter-md">
        <div className="flex min-w-0 flex-col gap-1">
          {design.afficher_invite && (
            <>
              <span className="font-label text-label-sm text-lavender">{s.guest}</span>
              <span className="font-title text-title-md break-words">{row ? guestName(row.guest) : s.previewGuest}</span>
            </>
          )}
          <span className="font-mono text-mono-sm text-lavender">{ticketCode ?? "VLR-XXXXXXXX"}</span>
        </div>
        <TicketQr content={content} label="QR code" className="h-24 w-24" />
      </div>
    </div>
  );

  const sample = rows.find((row) => row.ticket) ?? null;

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="tickets" title={s.title} subtitle={s.subtitle} actions={actions}>
      {notice && <Notice {...notice} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />

      {data && design && (
        <>
          <KpiRow label={s.kpiLabel}>
            <Kpi label={s.generated} icon={<TicketIcon size={20} aria-hidden="true" />} value={tickets.length} note={fill(s.onGuests, { n: rows.length })} />
            <Kpi label={s.active} icon={<QrCode size={20} aria-hidden="true" />} value={active} note={fill(s.activeNote, { used, other: tickets.length - active - used })} />
            <Kpi label={s.models} icon={<Palette size={20} aria-hidden="true" />} value={THEMES.length} note={fill(s.activeModel, { name: s.themes[design.theme] })} />
            <Kpi dark label={s.remaining} icon={<Hourglass size={20} aria-hidden="true" />} value={without.length} aside={s.ready} note={s.remainingNote} />
          </KpiRow>

          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <SectionTitle title={s.library} hint={s.libraryHint} />
              <div className="flex flex-wrap gap-gutter-xs">
                {(Object.keys(s.categories) as (keyof typeof s.categories)[]).map((key) => (
                  <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)} className={`cursor-pointer rounded-full px-3.5 py-1.5 font-label text-label-sm ${category === key ? "bg-primary-purple text-pure-white" : "bg-surface-lavender text-primary-purple"}`}>
                    {s.categories[key]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
              {THEMES.filter((item) => category === "all" || item.category === category).map((item) => (
                <button key={item.id} type="button" aria-pressed={design.theme === item.id} onClick={() => set("theme", item.id)} className={`cursor-pointer overflow-hidden rounded-md text-left ${design.theme === item.id ? "border-2 border-vibrant-purple bg-surface-lavender/40" : "border border-outline-light hover:border-vibrant-purple"}`}>
                  <span className="relative block h-32"><Image src={item.image} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" /></span>
                  <span className="flex items-center justify-between gap-gutter-sm p-3">
                    <span className="font-title text-title-md">{s.themes[item.id]}</span>
                    {design.theme === item.id ? <Badge tone="solid">{s.activeBadge}</Badge> : <span className="font-label text-label-sm text-muted-light">{s.categories[item.category]}</span>}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
            <div className={`${card} lg:col-span-7`}>
              <h2 className="border-b border-outline-light pb-gutter-sm font-headline text-headline-md">{s.editor}</h2>
              <Field label={s.titleField}><input value={design.titre} maxLength={80} onChange={(e) => set("titre", e.target.value)} className={input} /></Field>
              <Field label={s.message}><textarea rows={2} value={design.message} maxLength={220} onChange={(e) => set("message", e.target.value)} className={input} /></Field>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                <Field label={s.date}><input value={design.date_affichee} maxLength={80} onChange={(e) => set("date_affichee", e.target.value)} className={input} /></Field>
                <Field label={s.venue}><input value={design.lieu_affiche} maxLength={80} onChange={(e) => set("lieu_affiche", e.target.value)} className={input} /></Field>
              </div>
              <Field label={s.image}>
                <input type="file" disabled className={input} />
                <span className="font-body text-body-sm text-muted-light">{s.imageSoon}</span>
              </Field>
              <fieldset className="flex flex-col gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/50 p-gutter-md">
                <legend className="sr-only">{s.config}</legend>
                <p className="font-title text-title-md text-primary-purple" aria-hidden="true">{s.config}</p>
                {([[s.showGuest, design.afficher_invite, false], [s.uniqueCode, true, true], [s.blockSecond, true, true]] as const).map(([label, checked, locked]) => (
                  <label key={label} className="flex items-start gap-gutter-sm font-body text-body-sm">
                    <input type="checkbox" checked={checked} disabled={locked} onChange={(e) => set("afficher_invite", e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-vibrant-purple" />
                    {label}
                  </label>
                ))}
              </fieldset>
            </div>
            <div className="flex justify-center lg:col-span-5">{ticketCard(sample, null, "VELORA-APERCU")}</div>
          </section>

          <section className={panel}>
            <div className="flex flex-col gap-gutter-md border-b border-outline-light p-gutter-md sm:p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <SectionTitle title={s.registry} hint={s.registryHint} />
                <Link href={eventPath(lang, id, "invitations")} className="inline-flex items-center gap-gutter-xs font-label text-label-md text-vibrant-purple">
                  {s.seeGuests} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="flex flex-col gap-gutter-sm sm:flex-row">
                <label className="relative flex-1">
                  <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light" aria-hidden="true" />
                  <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder={s.searchPlaceholder} aria-label={c.search} className={`${input} pl-10!`} />
                </label>
                <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label={s.statusFilter} className={`${input} sm:w-auto!`}>
                  <option value="">{s.allStatuses}</option>
                  <option value="VALIDE">{s.status.VALIDE}</option>
                  <option value="UTILISE">{s.status.UTILISE}</option>
                  <option value="EXPIRE">{s.status.EXPIRE}</option>
                </select>
              </div>
            </div>

            {visible.length === 0 ? (
              <p className="p-gutter-xl text-center font-body text-body-md text-muted-light">{s.empty}</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-light-lavender/50 font-label text-label-sm text-muted-light">
                        {[s.cols.code, s.cols.guest, s.cols.category, s.cols.status, s.cols.check].map((label) => <th key={label} className="px-gutter-md py-3 first:pl-gutter-lg">{label}</th>)}
                        <th className="py-3 pr-gutter-lg text-right">{c.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {visible.map(({ ticket, row, name }) => (
                        <tr key={ticket.id} className="hover:bg-light-lavender/30">
                          <td className="py-3 pr-gutter-md pl-gutter-lg font-mono text-mono-sm whitespace-nowrap text-primary-purple">{shortCode(ticket)}</td>
                          <td className="px-gutter-md py-3">
                            <span className="block font-title text-title-md">{name}</span>
                            {row && <span className="text-muted-light">{fill(t.screens.invitations.places, { n: row.places })}</span>}
                          </td>
                          <td className="px-gutter-md py-3"><Badge tone={ticket.type_billet === "VIP" ? "dark" : "soft"}>{c.types[ticket.type_billet as keyof typeof c.types] ?? ticket.type_billet}</Badge></td>
                          <td className="px-gutter-md py-3">{statusBadge(ticket.statut)}</td>
                          <td className="px-gutter-md py-3 text-muted-light">{lastCheck(ticket.id)}</td>
                          <td className="py-3 pr-gutter-lg text-right">
                            <button type="button" disabled={!row} onClick={() => row && setPreview({ ...row, ticket })} className={smallButton}>{s.view}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-outline-light xl:hidden">
                  {visible.map(({ ticket, row, name }) => (
                    <li key={ticket.id} className="flex flex-col gap-gutter-xs p-gutter-md">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-mono text-mono-sm text-primary-purple">{shortCode(ticket)}</span>
                        {statusBadge(ticket.statut)}
                      </div>
                      <p className="font-title text-title-md break-words">{name}</p>
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-body text-body-sm text-muted-light">{lastCheck(ticket.id)}</span>
                        <button type="button" disabled={!row} onClick={() => row && setPreview({ ...row, ticket })} className={smallButton}>{s.view}</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {pages > 1 && (
              <div className="flex items-center justify-end gap-gutter-sm border-t border-outline-light px-gutter-lg py-gutter-md">
                <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className={smallButton}>{c.previous}</button>
                <span className="font-label text-label-sm tabular-nums">{current} / {pages}</span>
                <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className={smallButton}>{c.next}</button>
              </div>
            )}
          </section>
        </>
      )}

      {data && design && generating && (
        <GenerateDialog t={t} eventId={data.event.id} guests={without} design={design} onClose={() => setGenerating(false)} onDone={done} />
      )}
      {preview?.ticket && design && (
        <Modal title={s.preview} closeLabel={c.close} onClose={() => setPreview(null)}>
          <div className="flex justify-center">{ticketCard(preview, shortCode(preview.ticket), preview.ticket.code_unique)}</div>
          <button
            type="button"
            onClick={() => void downloadTicket({
              title: design.titre, message: design.message, date: design.date_affichee, venue: design.lieu_affiche,
              guest: design.afficher_invite ? guestName(preview.guest) : "",
              code: shortCode(preview.ticket!), content: preview.ticket!.code_unique, background: theme.image,
            })}
            className={gradientButton}
          >
            {s.download}
          </button>
        </Modal>
      )}
    </EventShell>
  );
}
