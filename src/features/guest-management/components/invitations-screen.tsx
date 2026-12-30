"use client";

import {
  CircleCheck, Clock, Copy, ExternalLink, Eye, FilePlus2, MoreVertical, Pencil, QrCode, RotateCcw, Search, Send,
  Trash2, Upload, UserCheck, UserPlus, Users, CheckCheck,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { EventShell } from "@/components/organizer/event-shell";
import { RightsBanner } from "@/features/commercial/components/rights-banner";
import { gradientButton, initialsOf } from "@/components/organizer/shell-frame";
import { deleteGuest, updateInvitation } from "@/features/event-management/api";
import {
  Badge, fill, input, Kpi, KpiRow, LoadState, Modal, Notice, outlineButton, panel, smallButton,
} from "@/features/event-management/components/ui";
import { parseEventDate } from "@/features/event-management/dates";
import { currentDesign, currentModel, guestName, guestRows, shortCode, storedDesign, TICKET_TYPES, type GuestRow } from "@/features/event-management/tickets";
import type { Guest } from "@/features/event-management/types";
import { useEventData } from "@/features/event-management/use-event-data";
import { GenerateDialog } from "@/features/ticketing/components/generate-dialog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { GuestForm, ImportDialog } from "./guest-dialogs";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };
type Dialog =
  | { kind: "add" } | { kind: "import" }
  | { kind: "generate"; guests: Guest[] }
  | { kind: "edit" | "details" | "delete"; row: GuestRow };

const PAGE = 10;
const sendState = (row: GuestRow) => (!row.ticket ? "none" : row.invitation?.date_envoi ? "sent" : "waiting");

// Numéro au format international pour wa.me ; 9 chiffres = numéro camerounais sans indicatif.
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return digits.length === 9 ? `237${digits}` : digits;
};

export function InvitationsScreen({ id, lang, t, userName }: Props) {
  const s = t.screens.invitations;
  const c = t.screens.common;
  const l = templateTexts(lang).library;
  const state = useEventData(id, lang);
  const data = state.data;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const [tab, setTab] = useState<"all" | "generated" | "pending" | "accepted" | "declined">("all");
  const [query, setQuery] = useState("");
  const [send, setSend] = useState("");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [rsvp, setRsvp] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [menu, setMenu] = useState<{ row: GuestRow; top: number; right: number } | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const [working, setWorking] = useState(false);

  const rows = data ? guestRows(data) : [];
  // Sans commande payée : préparer oui, générer et distribuer non.
  const unpaid = !data?.rights.commande_payee;
  const full = unpaid || data.rights.personnes_restantes === 0;
  const generated = rows.filter((row) => row.ticket);
  const sent = generated.filter((row) => row.invitation?.date_envoi).length;
  const answerOf = (row: GuestRow) => (row.ticket ? (row.invitation?.reponse_rsvp ?? "none") : "");
  const answers = { pending: "none", accepted: "CONFIRME", declined: "DECLINE" } as const;
  const count = (value: string) => rows.filter((row) => answerOf(row) === value).length;
  const needle = query.trim().toLowerCase();
  const filtered = rows.filter((row) =>
    (tab === "all" || (tab === "generated" ? Boolean(row.ticket) : answerOf(row) === answers[tab]))
    && (!rsvp || answerOf(row) === rsvp)
    && (!needle || [guestName(row.guest), row.guest.telephone, row.guest.email].join(" ").toLowerCase().includes(needle))
    && (!send || sendState(row) === send)
    && (!type || row.ticket?.type_billet === type)
    && (!date || row.invitation?.date_envoi?.slice(0, 10) === date));
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE, current * PAGE);
  const chosen = rows.filter((row) => selected.has(row.guest.id));
  const pageSelected = visible.length > 0 && visible.every((row) => selected.has(row.guest.id));

  const filter = <T,>(set: (value: T) => void) => (value: T) => { set(value); setPage(1); };
  const toggle = (ids: number[], on: boolean) =>
    setSelected((old) => {
      const next = new Set(old);
      ids.forEach((guestId) => (on ? next.add(guestId) : next.delete(guestId)));
      return next;
    });

  async function done(message: string, failed = 0) {
    setDialog(null);
    setSelected(new Set());
    await state.reload();
    setNotice({ message, error: failed > 0 });
  }

  async function markSent(targets: GuestRow[]) {
    setWorking(true);
    let count = 0;
    let failed = 0;
    let refusal: string | undefined;
    for (const row of targets) {
      if (!row.invitation || row.invitation.date_envoi) continue;
      try {
        await updateInvitation(row.invitation.id, { date_envoi: new Date().toISOString(), canal_envoi: "WHATSAPP" });
        count += 1;
      } catch (cause) { failed += 1; refusal = Object.values(parseApiError(cause).fieldErrors)[0]?.[0]; }
    }
    setWorking(false);
    await done(failed ? (refusal ?? c.error) : fill(s.markedDone, { n: count }), failed);
  }

  async function remove(row: GuestRow) {
    setWorking(true);
    try {
      await deleteGuest(row.guest.id);
      await done(s.deleted);
    } catch {
      setDialog(null);
      setNotice({ message: c.error, error: true });
    }
    setWorking(false);
  }

  const link = (row: GuestRow) =>
    row.invitation?.jeton_acces ? `${window.location.origin}/${lang}/invitation/${row.invitation.jeton_acces}` : null;

  async function copyLink(row: GuestRow) {
    const url = link(row);
    if (!url) return setNotice({ message: l.noLink, error: true });
    // Le presse-papiers n'existe qu'en HTTPS ou sur localhost : sinon on montre le lien.
    const copied = await navigator.clipboard?.writeText(url).then(() => true, () => false);
    setNotice({ message: copied ? l.copied : url });
  }

  function whatsapp(row: GuestRow) {
    if (!data || !row.guest.telephone || !row.ticket) return;
    const message = fill(s.whatsappMessage, {
      name: guestName(row.guest),
      event: data.event.nom,
      date: parseEventDate(data.event.date_debut).toLocaleString(locale, { dateStyle: "long", timeStyle: "short" }),
      venue: data.event.lieu,
      code: shortCode(row.ticket),
    }) + (link(row) ? `\n${fill(l.linkLine, { url: link(row)! })}` : "");
    window.open(`https://wa.me/${whatsappNumber(row.guest.telephone)}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  const sentDate = (row: GuestRow) =>
    row.invitation?.date_envoi
      ? new Date(row.invitation.date_envoi).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })
      : "—";

  const typeBadge = (row: GuestRow) =>
    row.ticket
      ? <Badge tone={row.ticket.type_billet === "VIP" ? "dark" : "soft"}>{c.types[row.ticket.type_billet as keyof typeof c.types] ?? row.ticket.type_billet}</Badge>
      : <span className="text-muted-light">—</span>;

  const sendBadge = (row: GuestRow) => {
    const value = sendState(row);
    const Icon = value === "sent" ? CheckCheck : Clock;
    return <Badge tone={value === "sent" ? "soft" : "outline"}><Icon size={14} aria-hidden="true" /> {s.send[value]}</Badge>;
  };

  const rsvpBadge = (row: GuestRow) => {
    const value = answerOf(row);
    if (!value) return <span className="text-muted-light">—</span>;
    return <Badge tone={value === "CONFIRME" ? "solid" : value === "DECLINE" ? "error" : "outline"}>{l.rsvp[value as keyof typeof l.rsvp]}</Badge>;
  };

  const menuButton = (row: GuestRow) => (
    <button
      type="button"
      aria-label={`${c.actions} : ${guestName(row.guest)}`}
      aria-haspopup="menu"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        setMenu({ row, top: Math.max(8, Math.min(box.bottom + 4, window.innerHeight - 380)), right: window.innerWidth - box.right });
      }}
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline-light hover:border-primary-purple"
    >
      <MoreVertical size={16} aria-hidden="true" />
    </button>
  );

  const menuItem = (label: string, icon: ReactNode, run: () => void, disabled = false, title?: string) => (
    <button type="button" role="menuitem" disabled={disabled} title={title} onClick={() => { setMenu(null); run(); }} className="flex w-full cursor-pointer items-center gap-gutter-sm rounded-base px-3 py-2 text-left font-label text-label-md hover:bg-surface-lavender disabled:cursor-not-allowed disabled:opacity-40">
      {icon} {label}
    </button>
  );

  const checkbox = (row: GuestRow) => (
    <input type="checkbox" checked={selected.has(row.guest.id)} onChange={(e) => toggle([row.guest.id], e.target.checked)} aria-label={fill(s.select, { name: guestName(row.guest) })} className="h-4 w-4 shrink-0 accent-vibrant-purple" />
  );

  const actions = data && (
    <>
      <button type="button" onClick={() => setDialog({ kind: "import" })} className={outlineButton}><Upload size={18} aria-hidden="true" /> {s.import}</button>
      <button type="button" onClick={() => setDialog({ kind: "add" })} className={outlineButton}><UserPlus size={18} aria-hidden="true" /> {s.add}</button>
      <button type="button" onClick={() => setDialog({ kind: "generate", guests: rows.filter((r) => !r.ticket).map((r) => r.guest) })} disabled={full} className={`${gradientButton} disabled:cursor-not-allowed disabled:opacity-60`}>
        <FilePlus2 size={18} aria-hidden="true" /> {s.create}
      </button>
    </>
  );

  const tabButton = (label: string, total: number, key: typeof tab) => (
    <button
      type="button"
      role="tab"
      aria-selected={key === tab}
      onClick={() => filter(setTab)(key)}
      className={`flex shrink-0 cursor-pointer items-center gap-gutter-xs border-b-2 px-gutter-md py-3 font-label text-label-md whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 ${key === tab ? "border-primary-purple text-primary-purple" : "border-transparent text-muted-light"}`}
    >
      {label} <Badge>{total}</Badge>
    </button>
  );

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="invitations" title={s.title} subtitle={s.subtitle} actions={actions}>
      {notice && <Notice {...notice} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />

      {data && (
        <>
          <KpiRow label={s.kpiLabel}>
            <Kpi label={s.guests} icon={<Users size={20} aria-hidden="true" />} value={rows.length} note={data.rights.commande_payee ? fill(s.quota, { used: data.rights.personnes_utilisees, n: data.rights.quota_personnes }) : s.noQuota} />
            <Kpi label={s.generated} icon={<QrCode size={20} aria-hidden="true" />} value={generated.length} note={fill(s.withoutTicket, { n: rows.length - generated.length })} />
            <Kpi label={s.sent} icon={<Send size={20} aria-hidden="true" />} value={sent} note={fill(s.toSend, { n: generated.length - sent })} />
            <Kpi dark label={s.responses} icon={<UserCheck size={20} aria-hidden="true" />} value={count("CONFIRME") + count("DECLINE")} note={fill(l.answered, { yes: count("CONFIRME"), no: count("DECLINE") })} />
          </KpiRow>

          <RightsBanner rights={data.rights} lang={lang} t={t} eventId={id} />

          <section className={panel}>
            <div role="tablist" className="flex overflow-x-auto border-b border-outline-light px-gutter-sm">
              {tabButton(s.tabs.all, rows.length, "all")}
              {tabButton(s.tabs.generated, generated.length, "generated")}
              {tabButton(s.tabs.pending, count("none"), "pending")}
              {tabButton(s.tabs.accepted, count("CONFIRME"), "accepted")}
              {tabButton(s.tabs.declined, count("DECLINE"), "declined")}
            </div>

            <div className="flex flex-col gap-gutter-sm border-b border-outline-light p-gutter-md sm:p-gutter-lg">
              <label className="relative block">
                <Search size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light" aria-hidden="true" />
                <input type="search" value={query} onChange={(e) => filter(setQuery)(e.target.value)} placeholder={s.searchPlaceholder} aria-label={c.search} className={`${input} pl-10!`} />
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm lg:flex lg:flex-wrap">
                <select value={send} onChange={(e) => filter(setSend)(e.target.value)} aria-label={s.sendFilter} className={`${input} lg:w-auto!`}>
                  <option value="">{s.sendFilter}</option>
                  <option value="none">{s.send.none}</option>
                  <option value="waiting">{s.send.waiting}</option>
                  <option value="sent">{s.send.sent}</option>
                </select>
                <select value={rsvp} onChange={(e) => filter(setRsvp)(e.target.value)} aria-label={s.rsvpFilter} className={`${input} lg:w-auto!`}>
                  <option value="">{s.rsvpFilter}</option>
                  {(["none", "CONFIRME", "DECLINE"] as const).map((value) => <option key={value} value={value}>{l.rsvp[value]}</option>)}
                </select>
                <select value={type} onChange={(e) => filter(setType)(e.target.value)} aria-label={s.typeFilter} className={`${input} lg:w-auto!`}>
                  <option value="">{s.typeFilter}</option>
                  {TICKET_TYPES.map((code) => <option key={code} value={code}>{c.types[code]}</option>)}
                </select>
                <input type="date" value={date} onChange={(e) => filter(setDate)(e.target.value)} aria-label={s.dateFilter} className={`${input} lg:w-auto!`} />
                <button type="button" onClick={() => { setQuery(""); setSend(""); setType(""); setDate(""); setRsvp(""); setTab("all"); setPage(1); }} className={`${smallButton} inline-flex items-center justify-center gap-gutter-xs`}>
                  <RotateCcw size={14} aria-hidden="true" /> {s.reset}
                </button>
              </div>
            </div>

            {chosen.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm bg-very-dark-purple px-gutter-lg py-3 text-pure-white">
                <span className="inline-flex items-center gap-gutter-sm font-label text-label-md"><CircleCheck size={18} aria-hidden="true" /> {fill(s.selected, { n: chosen.length })}</span>
                <div className="flex flex-wrap gap-gutter-sm">
                  <button type="button" onClick={() => setSelected(new Set())} className="cursor-pointer font-label text-label-sm text-lavender">{s.clear}</button>
                  <button type="button" disabled={full || chosen.every((r) => r.ticket)} onClick={() => setDialog({ kind: "generate", guests: chosen.filter((r) => !r.ticket).map((r) => r.guest) })} className="cursor-pointer rounded-full border border-lavender/40 px-3 py-1.5 font-label text-label-sm disabled:opacity-40">{s.bulkGenerate}</button>
                  <button type="button" disabled={unpaid || working || !chosen.some((r) => r.ticket && !r.invitation?.date_envoi)} onClick={() => void markSent(chosen)} className="cursor-pointer rounded-full bg-primary-purple px-3 py-1.5 font-label text-label-sm disabled:opacity-40">{s.bulkSent}</button>
                </div>
              </div>
            )}

            {visible.length === 0 ? (
              <div className="flex flex-col items-center gap-gutter-xs p-gutter-xl text-center">
                <p className="font-title text-title-md">{rows.length ? s.empty : s.noGuests}</p>
                {rows.length > 0 && <p className="font-body text-body-sm text-muted-light">{s.emptyHint}</p>}
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-light-lavender/50 font-label text-label-sm text-muted-light">
                        <th className="py-3 pr-2 pl-gutter-lg">
                          <input type="checkbox" checked={pageSelected} onChange={(e) => toggle(visible.map((r) => r.guest.id), e.target.checked)} aria-label={s.selectAll} className="h-4 w-4 accent-vibrant-purple" />
                        </th>
                        {[s.cols.guest, s.cols.contact, s.cols.type, s.cols.send, s.cols.rsvp, s.cols.date].map((label) => <th key={label} className="px-3 py-3">{label}</th>)}
                        <th className="py-3 pr-gutter-lg pl-3 text-right">{c.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {visible.map((row) => (
                        <tr key={row.guest.id} className="hover:bg-light-lavender/30">
                          <td className="py-3 pr-2 pl-gutter-lg">{checkbox(row)}</td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-gutter-sm">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-lavender font-label text-label-sm text-primary-purple">{initialsOf(guestName(row.guest))}</span>
                              <span>
                                <span className="block font-title text-title-md">{guestName(row.guest)}</span>
                                {row.ticket && <span className="block text-muted-light">{fill(s.places, { n: row.places })}</span>}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="block whitespace-nowrap">{row.guest.telephone ?? (row.guest.email ? "" : s.noContact)}</span>
                            <span className="block break-all text-muted-light">{row.guest.email}</span>
                          </td>
                          <td className="px-3 py-3">{typeBadge(row)}</td>
                          <td className="px-3 py-3">{sendBadge(row)}</td>
                          <td className="px-3 py-3">{rsvpBadge(row)}</td>
                          <td className="px-3 py-3 whitespace-nowrap">{sentDate(row)}</td>
                          <td className="py-3 pr-gutter-lg pl-3"><div className="flex justify-end">{menuButton(row)}</div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="divide-y divide-outline-light xl:hidden">
                  {visible.map((row) => (
                    <li key={row.guest.id} className="flex flex-col gap-gutter-sm p-gutter-md">
                      <div className="flex items-start gap-gutter-sm">
                        <span className="pt-1">{checkbox(row)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="font-title text-title-md break-words">{guestName(row.guest)}</p>
                          <p className="font-body text-body-sm break-all text-muted-light">{row.guest.telephone ?? row.guest.email ?? s.noContact}</p>
                        </div>
                        {menuButton(row)}
                      </div>
                      <div className="flex flex-wrap gap-gutter-xs">{row.ticket && typeBadge(row)}{sendBadge(row)}{row.ticket && rsvpBadge(row)}</div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-light px-gutter-lg py-gutter-md">
              <span className="font-label text-label-sm text-muted-light">
                {fill(s.range, { from: filtered.length ? (current - 1) * PAGE + 1 : 0, to: (current - 1) * PAGE + visible.length, total: filtered.length })}
              </span>
              <div className="flex items-center gap-gutter-sm">
                <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className={smallButton}>{c.previous}</button>
                <span className="font-label text-label-sm tabular-nums">{current} / {pages}</span>
                <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className={smallButton}>{c.next}</button>
              </div>
            </div>
          </section>
        </>
      )}

      {menu && (
        <>
          <button type="button" aria-label={c.close} onClick={() => setMenu(null)} className="fixed inset-0 z-40 cursor-default" />
          <div role="menu" onKeyDown={(e) => e.key === "Escape" && setMenu(null)} style={{ top: menu.top, right: menu.right }} className="fixed z-50 w-64 rounded-md border border-outline-light bg-pure-white p-gutter-xs shadow-xl">
            {menuItem(s.menu.details, <Eye size={16} aria-hidden="true" />, () => setDialog({ kind: "details", row: menu.row }))}
            {menuItem(s.menu.edit, <Pencil size={16} aria-hidden="true" />, () => setDialog({ kind: "edit", row: menu.row }))}
            {menuItem(s.menu.generate, <QrCode size={16} aria-hidden="true" />, () => setDialog({ kind: "generate", guests: [menu.row.guest] }), full || Boolean(menu.row.ticket))}
            {menuItem(l.copy, <Copy size={16} aria-hidden="true" />, () => void copyLink(menu.row), unpaid || !menu.row.ticket)}
            {menuItem(l.openPage, <ExternalLink size={16} aria-hidden="true" />, () => { window.open(link(menu.row)!, "_blank", "noopener,noreferrer"); }, !menu.row.invitation?.jeton_acces)}
            {menuItem(s.menu.whatsapp, <Send size={16} aria-hidden="true" />, () => whatsapp(menu.row), unpaid || !menu.row.ticket || !menu.row.guest.telephone)}
            {menuItem(s.menu.markSent, <CheckCheck size={16} aria-hidden="true" />, () => void markSent([menu.row]), unpaid || !menu.row.ticket || Boolean(menu.row.invitation?.date_envoi))}
            {menuItem(s.menu.delete, <Trash2 size={16} aria-hidden="true" />, () => setDialog({ kind: "delete", row: menu.row }), Boolean(menu.row.ticket), menu.row.ticket ? s.hasTicket : undefined)}
          </div>
        </>
      )}

      {data && dialog?.kind === "add" && <GuestForm t={t} eventId={data.event.id} locked={full} design={storedDesign(data, currentDesign(data, locale), locale)} modelId={currentModel(data)?.statut === "ACTIF" ? currentModel(data)?.id : undefined} onClose={() => setDialog(null)} onDone={done} />}
      {data && dialog?.kind === "edit" && <GuestForm t={t} eventId={data.event.id} design={storedDesign(data, currentDesign(data, locale), locale)} modelId={currentModel(data)?.statut === "ACTIF" ? currentModel(data)?.id : undefined} row={dialog.row} onClose={() => setDialog(null)} onDone={done} />}
      {data && dialog?.kind === "import" && <ImportDialog t={t} eventId={data.event.id} existing={data.guests} onClose={() => setDialog(null)} onDone={done} />}
      {data && dialog?.kind === "generate" && <GenerateDialog t={t} eventId={data.event.id} guests={dialog.guests} rights={data.rights} design={storedDesign(data, currentDesign(data, locale), locale)} model={currentModel(data)?.statut === "ACTIF" ? currentModel(data) : undefined} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === "details" && (
        <Modal title={guestName(dialog.row.guest)} closeLabel={c.close} onClose={() => setDialog(null)}>
          <dl className="flex flex-col gap-gutter-sm font-body text-body-sm">
            {[
              [s.cols.contact, [dialog.row.guest.telephone, dialog.row.guest.email].filter(Boolean).join(" • ") || s.noContact],
              [s.cols.type, dialog.row.ticket ? `${c.types[dialog.row.ticket.type_billet as keyof typeof c.types] ?? dialog.row.ticket.type_billet} • ${fill(s.places, { n: dialog.row.places })}` : "—"],
              [s.cols.send, s.send[sendState(dialog.row)]],
              [s.cols.date, sentDate(dialog.row)],
              [t.screens.tickets.cols.code, dialog.row.ticket ? shortCode(dialog.row.ticket) : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-gutter-md">
                <dt className="text-muted-light">{label}</dt>
                <dd className="text-right break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
      {dialog?.kind === "delete" && (
        <Modal title={fill(s.deleteTitle, { name: guestName(dialog.row.guest) })} closeLabel={c.close} onClose={() => setDialog(null)}>
          <p className="font-body text-body-md">{s.deleteText}</p>
          <div className="flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setDialog(null)} className={smallButton}>{c.cancel}</button>
            <button type="button" disabled={working} onClick={() => void remove(dialog.row)} className="cursor-pointer rounded-full bg-error px-gutter-md py-2.5 font-label text-label-md text-on-error disabled:opacity-60">{s.menu.delete}</button>
          </div>
        </Modal>
      )}
    </EventShell>
  );
}
