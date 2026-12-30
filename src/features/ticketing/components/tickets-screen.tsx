"use client";

import { ArrowRight, Hourglass, Lock, Palette, QrCode, Save, Search, Sparkles, Ticket as TicketIcon } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { RightsBanner } from "@/features/commercial/components/rights-banner";
import { updateInvitation } from "@/features/event-management/api";
import {
  Badge, card, fill, Field, input, Kpi, KpiRow, LoadState, Modal, Notice, outlineButton, panel, SectionTitle, smallButton,
} from "@/features/event-management/components/ui";
import { currentDesign, currentModel, defaultDate, guestName, guestRows, shortCode, storedDesign, type GuestRow } from "@/features/event-management/tickets";
import type { TicketDesign } from "@/features/event-management/types";
import { useEventData } from "@/features/event-management/use-event-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { buildData } from "@/features/invitation-templates/data";
import { PreviewDialog } from "@/features/invitation-templates/experience";
import { ImportedExperience } from "@/features/invitation-templates/imported/imported-experience";
import { resolveConfig } from "@/features/invitation-templates/registry";
import { CLASSIC_IMAGES, ClassicCard } from "@/features/invitation-templates/templates/classique/card";
import { EnvelopeCard } from "@/features/invitation-templates/templates/enveloppe/card";
import { Thumbnail } from "@/features/invitation-templates/thumbnail";
import { isImported, type ModelRecord } from "@/features/invitation-templates/types";
import { downloadTicket } from "../qr";
import { GenerateDialog } from "./generate-dialog";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

export function TicketsScreen({ id, lang, t, userName }: Props) {
  const s = t.screens.tickets;
  const c = t.screens.common;
  const l = templateTexts(lang).library;
  const state = useEventData(id, lang);
  const data = state.data;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const [draft, setDraft] = useState<TicketDesign | null>(null);
  const [category, setCategory] = useState<keyof typeof l.categories>("all");
  const [modelId, setModelId] = useState<number | null>(null);
  const [trying, setTrying] = useState<ModelRecord | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState<GuestRow | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);

  const design = data ? (draft ?? currentDesign(data, locale)) : null;
  const model = data ? (data.models.find((item) => item.id === modelId) ?? currentModel(data)) : undefined;
  const config = resolveConfig(model?.configuration, design?.theme);
  const theme = model && !isImported(model.configuration) && config.composant === "classique" ? config.reglages.theme : (design?.theme ?? "imperial");
  // La bibliothèque montre les modèles publiés, et celui déjà utilisé même s'il a été retiré.
  const library = data?.models.filter((item) => item.statut === "ACTIF" || item.id === model?.id) ?? [];
  const published = data?.models.filter((item) => item.statut === "ACTIF").length ?? 0;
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
    const stored = storedDesign(data, { ...design, theme: theme as TicketDesign["theme"] }, locale);
    // Le design est recopié sur chaque invitation, par petits lots.
    for (let i = 0; i < data.invitations.length; i += 4) {
      const results = await Promise.allSettled(
        data.invitations.slice(i, i + 4).map((invitation) =>
          updateInvitation(invitation.id, {
          personnalisation: { ...invitation.personnalisation, ...stored },
          ...(model && model.id !== invitation.modele_id ? { modele_id: model.id } : {}),
        })),
      );
      failed += results.filter((result) => result.status === "rejected").length;
    }
    await state.reload();
    setSaving(false);
    if (!failed) { setDraft(null); setModelId(null); }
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
      <button type="button" onClick={() => setGenerating(true)} disabled={!without.length || !data.rights.commande_payee || data.rights.personnes_restantes === 0} className={`${gradientButton} disabled:cursor-not-allowed disabled:opacity-60`}>
        <Sparkles size={18} aria-hidden="true" /> {fill(s.generate, { n: without.length })}
      </button>
    </>
  );

  const dataFor = (row: GuestRow | null, code: string) => buildData(
    data!.event,
    { ...storedDesign(data!, design!, locale), places: row?.places ?? 1 },
    row ? guestName(row.guest) : s.previewGuest,
    code,
    "VALIDE",
  );
  // Modèle importé choisi : son rendu vient de l'archive, on montre sa miniature.
  const imported = model && isImported(model.configuration) ? model.version_publiee : null;
  const ticketCard = (row: GuestRow | null, code: string | null) => design && (
    imported
      ? (
        <div className="w-full max-w-sm overflow-hidden rounded-md border border-outline-light">
          <Thumbnail config={model!.configuration} imported={imported} />
          <div className="flex items-center justify-between gap-gutter-sm p-3">
            <span className="font-title text-title-md break-words">{model!.nom}</span>
            <button type="button" onClick={() => setTrying(model!)} className={smallButton}>{l.preview}</button>
          </div>
        </div>
      )
      : config.composant === "enveloppe"
      ? <div className="w-full" style={{ "--ve-accent": config.reglages.accent, "--ve-ink": config.reglages.encre } as CSSProperties}><EnvelopeCard data={{ ...dataFor(row, code ?? "VELORA-APERCU"), ...(code ? {} : { reference: "VLR-XXXXXXXX" }) }} lang={lang} /></div>
      : <ClassicCard data={dataFor(row, code ?? "VELORA-APERCU")} lang={lang} theme={theme} code={code ? undefined : null} />
  );

  const sample = rows.find((row) => row.ticket) ?? null;
  const link = (row: GuestRow) =>
    row.invitation?.jeton_acces ? `${window.location.origin}/${lang}/invitation/${row.invitation.jeton_acces}` : null;

  async function copyLink(row: GuestRow) {
    const url = link(row);
    setPreview(null);
    if (!url) return setNotice({ message: l.noLink, error: true });
    // Le presse-papiers n'existe qu'en HTTPS ou sur localhost : sinon on montre le lien.
    const copied = await navigator.clipboard?.writeText(url).then(() => true, () => false);
    setNotice({ message: copied ? l.copied : url });
  }

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="tickets" title={s.title} subtitle={s.subtitle} actions={actions}>
      {notice && <Notice {...notice} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />

      {data && design && (
        <>
          <KpiRow label={s.kpiLabel}>
            <Kpi label={s.generated} icon={<TicketIcon size={20} aria-hidden="true" />} value={tickets.length} note={fill(s.onGuests, { n: rows.length })} />
            <Kpi label={s.active} icon={<QrCode size={20} aria-hidden="true" />} value={active} note={fill(s.activeNote, { used, other: tickets.length - active - used })} />
            <Kpi label={s.models} icon={<Palette size={20} aria-hidden="true" />} value={published} note={fill(s.activeModel, { name: model?.nom ?? s.themes[design.theme] })} />
            <Kpi dark label={s.remaining} icon={<Hourglass size={20} aria-hidden="true" />} value={without.length} aside={s.ready} note={s.remainingNote} />
          </KpiRow>

          <RightsBanner rights={data.rights} lang={lang} t={t} eventId={id} />

          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <SectionTitle title={s.library} hint={s.libraryHint} />
              <div className="flex flex-wrap gap-gutter-xs">
                {(Object.keys(l.categories) as (keyof typeof l.categories)[])
                  .filter((key) => key === "all" || library.some((item) => item.configuration?.categorie === key))
                  .map((key) => (
                    <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)} className={`cursor-pointer rounded-full px-3.5 py-1.5 font-label text-label-sm ${category === key ? "bg-primary-purple text-pure-white" : "bg-surface-lavender text-primary-purple"}`}>
                      {l.categories[key]}
                    </button>
                  ))}
              </div>
            </div>
            {library.length === 0 && <p className="font-body text-body-sm text-muted-light">{l.empty}</p>}
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
              {library.filter((item) => category === "all" || item.configuration?.categorie === category).map((item) => (
                <div key={item.id} className={`flex flex-col overflow-hidden rounded-md ${model?.id === item.id ? "border-2 border-vibrant-purple bg-surface-lavender/40" : "border border-outline-light"}`}>
                  <button type="button" aria-pressed={model?.id === item.id} disabled={data.rights.modeles_verrouilles.includes(item.id)} onClick={() => setModelId(item.id)} className="cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-60">
                    <Thumbnail config={item.configuration} imported={item.version_publiee} />
                    <span className="flex items-center justify-between gap-gutter-sm p-3">
                      <span className="font-title text-title-md break-words">{item.nom}</span>
                      {data.rights.modeles_verrouilles.includes(item.id)
                        ? <Badge tone="outline"><Lock size={12} aria-hidden="true" /> {t.screens.rights.lockedModel}</Badge>
                        : model?.id === item.id && <Badge tone="solid">{s.activeBadge}</Badge>}
                    </span>
                  </button>
                  <div className="mt-auto flex items-center justify-between gap-gutter-sm px-3 pb-3">
                    <span className="font-label text-label-sm text-muted-light">{item.statut === "ACTIF" ? (l.categories[item.configuration?.categorie as keyof typeof l.categories] ?? "") : l.unpublished}</span>
                    <button type="button" onClick={() => setTrying(item)} className={smallButton}>{l.preview}</button>
                  </div>
                </div>
              ))}
            </div>
            {modelId !== null && data.invitations.some((i) => i.modele_id !== modelId) && <p role="status" className="font-body text-body-sm text-vibrant-purple">{l.needsSave}</p>}
          </section>

          <section className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
            <div className={`${card} lg:col-span-7`}>
              <h2 className="border-b border-outline-light pb-gutter-sm font-headline text-headline-md">{s.editor}</h2>
              <Field label={s.titleField}><input value={design.titre} maxLength={80} onChange={(e) => set("titre", e.target.value)} className={input} /></Field>
              <Field label={l.celebrants}>
                <input value={design.celebres ?? ""} maxLength={60} onChange={(e) => set("celebres", e.target.value)} className={input} />
                <span className="font-body text-body-sm text-muted-light">{l.celebrantsHint}</span>
              </Field>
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
            <div className="flex justify-center lg:col-span-5">{ticketCard(sample, null)}</div>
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
        <GenerateDialog t={t} eventId={data.event.id} guests={without} rights={data.rights} design={{ ...storedDesign(data, design, locale), theme: theme as TicketDesign["theme"] }} model={model?.statut === "ACTIF" ? model : undefined} onClose={() => setGenerating(false)} onDone={done} />
      )}
      {preview?.ticket && design && (
        <Modal title={s.preview} closeLabel={c.close} onClose={() => setPreview(null)}>
          {/* Billet d'un modèle importé : la version figée à sa génération, telle que l'invité la voit. */}
          {modelId === null && preview.invitation?.modele_version
            ? <ImportedExperience version={preview.invitation.modele_version} data={dataFor(preview, preview.ticket.code_unique)} ticketType={preview.ticket.type_billet} lang={lang} rsvp={preview.invitation.reponse_rsvp} className="h-[60vh] w-full overflow-hidden rounded-md" />
            : <div className="flex justify-center">{ticketCard(preview, preview.ticket.code_unique)}</div>}
          <div className="flex flex-wrap justify-center gap-gutter-sm">
            <button type="button" disabled={!data!.rights.commande_payee} onClick={() => void copyLink(preview)} className={outlineButton}>{l.copy}</button>
            {link(preview) && <a href={link(preview)!} target="_blank" rel="noopener noreferrer" className={outlineButton}>{l.openPage}</a>}
          </div>
          <button
            type="button"
            onClick={() => void downloadTicket({
              title: design.titre, message: design.message, date: design.date_affichee || defaultDate(data!, locale), venue: design.lieu_affiche,
              guest: design.afficher_invite ? guestName(preview.guest) : "",
              code: shortCode(preview.ticket!), content: preview.ticket!.code_unique, background: CLASSIC_IMAGES[theme] ?? CLASSIC_IMAGES.imperial,
            })}
            className={gradientButton}
          >
            {s.download}
          </button>
        </Modal>
      )}
      {data && design && trying && (
        <PreviewDialog config={trying.configuration} imported={isImported(trying.configuration) ? trying.version_publiee : null} data={dataFor(sample, "VELORA-APERCU")} lang={lang} closeLabel={c.close} onClose={() => setTrying(null)} />
      )}
    </EventShell>
  );
}
