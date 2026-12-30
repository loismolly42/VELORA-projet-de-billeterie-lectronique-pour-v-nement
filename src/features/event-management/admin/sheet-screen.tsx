"use client";

import {
  ArrowLeft, Ban, CalendarDays, CircleUser, Eye, Hourglass, MailCheck, MapPin, Package, PartyPopper, PauseCircle, Pencil,
  RotateCcw, ScanLine, Send, Ticket, User, UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { money, useCommerce } from "@/features/commercial/admin/data";
import { AdminModal, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import { withLocale, type Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { Badge, fill, Notice } from "../components/ui";
import { parseEventDate } from "../dates";
import { daysLeft, indicators, loadSheet } from "./data";
import { EditEventDialog, EventStatusDialog } from "./event-dialogs";
import { AccessSection, ActivitySection, InvitationsSection } from "./sheet-sections";
import { adminPhase } from "./status";

type Dialog = "organiser" | "edit" | "status";

const hint = "font-body text-body-sm text-muted-light";
const term = "font-label text-label-sm uppercase text-muted-light";
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);

/** Fiche d'un événement pour l'administrateur (maquette « Fiche événement »). */
export function EventSheetScreen({ lang, id }: { lang: Locale; id: string }) {
  const texts = adminTexts(lang);
  const t = texts.sheet;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const load = useCallback(() => loadSheet(id), [id]);
  const { data: sheet, failed, reload } = useCommerce(load);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState("");

  const back = (
    <Link href={withLocale(lang, "/admin/evenements")} className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary">
      <ArrowLeft size={16} aria-hidden="true" /> {t.back}
    </Link>
  );
  if (!sheet) {
    return (
      <>
        {back}
        {failed ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span className="font-body text-body-sm">{t.loadError}</span>
            <button type="button" onClick={() => void reload()} className={`${ghostButton} ${medium}`}>{t.retry}</button>
          </div>
        ) : <p role="status" className={hint}>{t.loading}</p>}
      </>
    );
  }

  const { event, organiser, contact, rights, orders, payments } = sheet;
  const n = indicators(sheet);
  const start = parseEventDate(event.date_debut);
  const end = event.date_fin ? parseEventDate(event.date_fin) : null;
  const full = (at: Date) => at.toLocaleString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const short = (value: string) => new Date(value).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  const responsible = [organiser?.responsable?.prenom, organiser?.responsable?.nom].filter(Boolean).join(" ") || organiser?.nom || "—";
  const eventType = t.eventTypes[event.type_evenement as keyof typeof t.eventTypes] ?? event.type_evenement;
  const paid = orders.filter((order) => order.statut === "PAYEE");
  const phase = adminPhase(event, paid.length > 0);
  const pending = orders.some((order) => order.statut === "EN_ATTENTE");
  const packs = [...new Set(paid.flatMap((order) => (order.pack ? [order.pack.nom] : [])))].join(", ");
  const reference = `EV-${start.getFullYear()}-${String(event.id).padStart(4, "0")}`;
  const cancelled = phase === "cancelled";

  const open = (next: Dialog) => { setDialog(next); setNotice(""); };
  const saved = async (message: string) => { setDialog(null); await reload(); setNotice(message); };

  const kpis = [
    { key: "quota", icon: Package, value: String(rights.quota_personnes), note: rights.commande_payee ? packs || t.kpi.quotaNote : t.kpi.noPaid },
    { key: "generated", icon: MailCheck, value: String(n.generated), note: fill(t.kpi.generatedNote, { p: percent(rights.personnes_utilisees, rights.quota_personnes), n: rights.personnes_utilisees }), bar: percent(rights.personnes_utilisees, rights.quota_personnes) },
    { key: "sent", icon: Send, value: String(n.sent), note: fill(t.kpi.sentNote, { p: percent(n.sent, n.generated) }), bar: percent(n.sent, n.generated) },
    { key: "viewed", icon: Eye, value: "—", note: t.kpi.viewedNote },
    { key: "yes", icon: UserCheck, value: String(n.yes), note: fill(t.kpi.yesNote, { p: percent(n.yes, n.generated), n: n.no }), bar: percent(n.yes, n.generated) },
    { key: "waiting", icon: Hourglass, value: String(n.waiting), note: fill(t.kpi.waitingNote, { p: percent(n.waiting, n.generated) }) },
    { key: "active", icon: Ticket, value: String(n.active), note: t.kpi.activeNote },
    { key: "entries", icon: ScanLine, value: `${n.used} / ${n.used + n.active}`, note: phase === "upcoming" || phase === "draft" ? fill(t.kpi.daysLeft, { n: daysLeft(event) }) : t.phases[phase] },
  ] as const;

  const info = (label: string, value: ReactNode, wide = false) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className={term}>{label}</dt>
      <dd className="font-body text-body-sm break-words whitespace-pre-line">{value || <span className="text-muted-light">{t.notProvided}</span>}</dd>
    </div>
  );
  const line = (label: string, value: ReactNode) => (
    <div className="flex flex-wrap justify-between gap-gutter-xs border-b border-outline-light py-gutter-xs last:border-0">
      <dt className={hint}>{label}</dt>
      <dd className="text-right font-body text-body-sm font-semibold">{value}</dd>
    </div>
  );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        {back}
        <span className="font-mono text-mono-sm text-muted-light">{t.reference} {reference}</span>
      </div>
      {notice && <Notice message={notice} closeLabel={t.close} onClose={() => setNotice("")} />}

      <header className={`${surface} flex flex-wrap items-start gap-gutter-md p-gutter-md sm:p-gutter-lg`}>
        <span aria-hidden="true" className="flex h-24 w-24 shrink-0 items-center justify-center rounded-md bg-linear-to-br from-very-dark-purple to-primary text-lavender"><PartyPopper size={36} /></span>
        <div className="min-w-0 flex-1 basis-60">
          <div className="flex flex-wrap gap-gutter-xs">
            <Badge>{eventType}</Badge>
            <Badge tone={cancelled ? "error" : phase === "ongoing" ? "solid" : "outline"}>{t.phases[phase]}</Badge>
          </div>
          <h1 className="font-display text-headline-md break-words">{event.nom}</h1>
          <p className={`${hint} flex items-center gap-gutter-xs`}><CalendarDays size={15} aria-hidden="true" className="shrink-0" /> {full(start)}</p>
          <p className={`${hint} flex items-center gap-gutter-xs`}><MapPin size={15} aria-hidden="true" className="shrink-0" /> {[event.lieu, event.adresse].filter(Boolean).join(", ")}</p>
          <p className={`${hint} flex items-center gap-gutter-xs`}><User size={15} aria-hidden="true" className="shrink-0" /> {t.organiser} : <strong className="text-on-surface-light">{responsible}</strong></p>
        </div>
        <div className="flex flex-wrap gap-gutter-xs">
          <button type="button" disabled={!organiser} onClick={() => open("organiser")} className={`${ghostButton} ${small}`}><CircleUser size={15} aria-hidden="true" /> {t.actions.organiser}</button>
          <button type="button" onClick={() => open("edit")} className={`${primaryButton} ${small}`}><Pencil size={15} aria-hidden="true" /> {t.actions.edit}</button>
          <button type="button" disabled title={t.actions.suspendHint} className={`${ghostButton} ${small}`}><PauseCircle size={15} aria-hidden="true" /> {t.actions.suspend}</button>
          <button type="button" onClick={() => open("status")} className={`${ghostButton} ${small} ${cancelled ? "" : "text-error"}`}>
            {cancelled ? <RotateCcw size={15} aria-hidden="true" /> : <Ban size={15} aria-hidden="true" />} {cancelled ? t.actions.restore : t.actions.cancel}
          </button>
        </div>
      </header>

      <nav aria-label={t.tabsLabel} className="flex flex-wrap gap-gutter-xs">
        {(["indicateurs", "informations", "invitations", "controle", "activite"] as const).map((key) => (
          <a key={key} href={`#${key}`} className={`${ghostButton} ${small}`}>{t.tabs[key]}</a>
        ))}
      </nav>

      <ul id="indicateurs" className="grid scroll-mt-24 grid-cols-1 gap-gutter-sm sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.key} label={t.kpi[kpi.key]} value={kpi.value} icon={kpi.icon} note={kpi.note} />
        ))}
      </ul>

      <div id="informations" className="grid scroll-mt-24 items-start gap-gutter-md xl:grid-cols-5">
        <section aria-label={t.general.title} className={`${surface} p-gutter-md xl:col-span-3`}>
          <h2 className="mb-gutter-sm border-b border-outline-light pb-gutter-xs font-display text-title-lg">{t.general.title}</h2>
          <dl className="grid gap-gutter-md sm:grid-cols-2">
            {info(t.general.description, event.description, true)}
            {info(t.general.type, eventType)}
            {info(t.general.created, short(event.created_at))}
            {info(t.general.start, full(start))}
            {info(t.general.end, end && full(end))}
            {info(t.general.place, event.lieu)}
            {info(t.general.address, event.adresse)}
          </dl>
        </section>

        <section aria-label={t.commercial.title} className={`${surface} p-gutter-md xl:col-span-2`}>
          <div className="mb-gutter-sm flex flex-wrap items-center justify-between gap-gutter-xs border-b border-outline-light pb-gutter-xs">
            <h2 className="font-display text-title-lg">{t.commercial.title}</h2>
            <Badge tone={pending ? "soft" : paid.length ? "solid" : "outline"}>{pending ? t.commercial.pending : paid.length ? t.commercial.paid : t.commercial.none}</Badge>
          </div>
          <dl>
            {line(t.commercial.organiser, organiser ? `${responsible} (${organiser.nom})` : "—")}
            {line(t.commercial.pack, packs || "—")}
            {line(t.commercial.date, paid.length ? short([...paid].sort((a, b) => a.date_commande.localeCompare(b.date_commande))[0].date_commande) : "—")}
            {line(t.commercial.quota, fill(t.commercial.people, { n: rights.quota_personnes }))}
            {line(t.commercial.agents, `${rights.agents_utilises} / ${rights.agents_autorises}`)}
            {line(t.commercial.amount, money(paid.reduce((sum, order) => sum + Number(order.montant), 0), lang, paid[0]?.devise))}
          </dl>
          <ul className="mt-gutter-sm flex flex-col gap-gutter-xs">
            {payments.map((payment) => (
              <li key={payment.id} className="rounded-base bg-surface-lavender/40 p-gutter-sm font-mono text-mono-sm break-all">
                {[t.methods[payment.methode as keyof typeof t.methods] ?? payment.methode, payment.reference_transaction, money(payment.montant, lang)].filter(Boolean).join(" • ")}
              </li>
            ))}
          </ul>
          <Link href={withLocale(lang, "/admin/commandes")} className="mt-gutter-sm inline-block font-label text-label-md text-primary underline">{t.commercial.manage}</Link>
        </section>
      </div>

      <InvitationsSection t={t} locale={locale} sheet={sheet} />
      <AccessSection t={t} locale={locale} sheet={sheet} />
      <ActivitySection t={t} locale={locale} sheet={sheet} />

      {dialog === "organiser" && organiser && (
        <AdminModal title={t.contact.title} closeLabel={t.close} onClose={() => setDialog(null)}>
          <dl className="mt-gutter-sm">
            {line(t.contact.responsible, responsible)}
            {line(t.contact.organisation, organiser.nom)}
            {line(t.contact.phone, contact?.telephone || organiser.telephone || "—")}
            {line(t.contact.email, contact?.email || organiser.email || "—")}
            {line(t.contact.events, sheet.events.filter((e) => e.organisation_id === organiser.id).length)}
          </dl>
        </AdminModal>
      )}

      {dialog === "edit" && <EditEventDialog t={t} event={event} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog === "status" && <EventStatusDialog t={t} event={event} onClose={() => setDialog(null)} onSaved={saved} />}
    </>
  );
}
