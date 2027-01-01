"use client";

import { CircleCheck, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { eventPath, EventShell } from "@/components/organizer/event-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { createOrder, fetchAll } from "@/features/event-management/api";
import { Badge, card, Field, fill, input, LoadState, Modal, Notice, panel, SectionTitle, smallButton } from "@/features/event-management/components/ui";
import { parseEventDate } from "@/features/event-management/dates";
import type { EventDashboardData, Order, Pack } from "@/features/event-management/types";
import { SalesTermsNotice } from "@/features/settings/sales-terms-notice";
import { useEventData } from "@/features/event-management/use-event-data";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

const PAID = ["PAYEE", "PAYE", "LIVREE", "TERMINEE"];
const cancelled = (order: Order) => order.statut.startsWith("ANNUL");

// Packs et commandes d'un événement (maquette « VeloraEventPacks »).
export function PacksScreen({ id, lang, t, userName }: Props) {
  const o = t.screens.orders;
  const c = t.screens.common;
  const state = useEventData(id, lang);
  const data = state.data;
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [packsError, setPacksError] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const locale = lang === "fr" ? "fr-FR" : "en-GB";

  const loadPacks = useCallback(
    () =>
      fetchAll<Pack>("/packs").then(
        (all) => { setPacks(all.filter((pack) => pack.statut === "ACTIF").sort((a, b) => Number(a.prix) - Number(b.prix))); setPacksError(false); },
        () => setPacksError(true),
      ),
    [],
  );
  useEffect(() => { void loadPacks(); }, [loadPacks]);

  const money = (amount: string, currency: string) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount));
  const statusLabel = (status: string) => o.status[status as keyof typeof o.status] ?? status;

  const selected = packs?.find((pack) => pack.id === choice) ?? null;
  const duplicate = !!selected && !!data?.orders.some((order) => order.pack_id === selected.id && order.statut === "EN_ATTENTE");

  async function order() {
    if (!data || !selected) return;
    setSending(true);
    try {
      await createOrder(data.event.id, selected.id);
      await state.reload();
      setNotice({ text: fill(o.done, { name: selected.nom }) });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setNotice({ text: c.error, error: true });
    } finally {
      setSending(false);
      setChoice(null);
    }
  }

  function summary(current: EventDashboardData) {
    const active = current.orders.filter((item) => !cancelled(item));
    const total = current.rights.quota_personnes;
    const used = current.rights.personnes_utilisees;
    const rate = total ? Math.round((used / total) * 100) : 0;
    const pending = active.filter((item) => item.statut === "EN_ATTENTE").reduce((sum, item) => sum + item.quota_invitations, 0);
    const paid = current.rights.commande_payee && !pending;
    // Le pack mis en avant est un pack payé s'il y en a un.
    const main = [...active].sort((a, b) => Number(b.statut === "PAYEE") - Number(a.statut === "PAYEE") || b.quota_invitations - a.quota_invitations)[0];
    const title = main ? `${main.pack?.nom ?? o.current} — ${fill(o.invitationsCount, { n: total })}` : o.noPack;

    return (
      <section className="flex flex-col gap-gutter-lg rounded-lg border border-outline-dark bg-very-dark-purple bg-linear-to-br from-very-dark-purple via-deep-aubergine to-primary-purple/60 p-gutter-lg text-pure-white shadow-lg sm:p-gutter-xl">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-lavender">{o.current}</span>
            <h2 className="font-display text-headline-lg-mobile lg:text-headline-lg">{title}</h2>
            {!main && <p className="font-body text-body-sm text-lavender">{o.noPackHint}</p>}
          </div>
          {main && (
            <span className="rounded-full border border-outline-dark bg-surface-card-dark px-4 py-1.5 font-label text-label-md text-lavender">
              {paid ? o.paidBadge : pending ? o.pendingBadge : current.rights.commande_payee ? o.paidBadge : o.activeBadge}
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
          {[[o.total, total], [o.used, used], [o.left, Math.max(0, total - used)]].map(([label, value]) => (
            <div key={label} className="rounded-md border border-outline-dark bg-surface-card-dark/80 p-gutter-md">
              <span className="block font-label text-label-sm text-lavender">{label}</span>
              <span className="font-display text-headline-lg tabular-nums">{value}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between gap-gutter-sm font-label text-label-sm">
            <span>{o.usage}</span>
            <span className="tabular-nums">{used} / {total} ({rate} %)</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-outline-dark bg-surface-dark">
            <div className="h-full rounded-full bg-linear-to-r from-bright-violet to-lavender" style={{ width: `${Math.min(100, rate)}%` }} />
          </div>
          {total > 0 && used > total && <p role="alert" className="font-label text-label-md text-lavender">{fill(o.over, { n: used - total })}</p>}
          {pending > 0 && <p className="font-label text-label-sm text-lavender">{fill(o.pendingNote, { n: pending })}</p>}
        </div>
      </section>
    );
  }

  function services(current: EventDashboardData) {
    const { commande_payee, quota_personnes, agents_autorises: agents } = current.rights;
    const included = commande_payee
      ? [fill(o.incInvitations, { n: quota_personnes }), o.incQr, ...(agents ? [fill(o.incAgents, { n: agents })] : [])]
      : [];
    const row = "flex items-center justify-between gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/35 p-3.5";

    return (
      <section className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
        <article className={card}>
          <h2 className="font-headline text-headline-md">{o.included}</h2>
          {included.length === 0 ? (
            <p className="font-body text-body-sm text-muted-light">{o.includedEmpty}</p>
          ) : (
            <ul className="flex flex-col gap-gutter-sm font-body text-body-md">
              {included.map((line) => (
                <li key={line} className="flex items-start gap-gutter-sm"><CircleCheck size={18} className="mt-0.5 shrink-0 text-primary-purple" aria-hidden="true" /> {line}</li>
              ))}
            </ul>
          )}
        </article>
        <article id="packs" className={card}>
          <h2 className="font-headline text-headline-md">{o.available}</h2>
          <div className="flex flex-col gap-gutter-sm">
            {packsError && (
              <p role="alert" className="flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-error">
                {c.error} <button type="button" onClick={() => void loadPacks()} className={smallButton}>{t.retry}</button>
              </p>
            )}
            {packs?.length === 0 && <p className="font-body text-body-sm text-muted-light">{o.availableEmpty}</p>}
            {packs?.map((pack) => (
              <div key={pack.id} className={row}>
                <div className="min-w-0">
                  <p className="font-title text-title-md break-words">{pack.nom} — {money(pack.prix, pack.devise)}</p>
                  <span className="font-body text-body-sm text-muted-light">{fill(o.packLine, { n: pack.quota_invitations, agents: pack.nb_agents_autorises })}{pack.description ? ` • ${pack.description}` : ""}</span>
                </div>
                <button type="button" onClick={() => setChoice(pack.id)} className={`${smallButton} shrink-0 border-primary-purple! text-primary-purple`}>{o.buy}</button>
              </div>
            ))}
            <div className={row}>
              <div className="min-w-0">
                <p className="font-title text-title-md">{o.extraAgents}</p>
                <span className="font-body text-body-sm text-muted-light">{o.extraAgentsHint}</span>
              </div>
              <Link href={eventPath(lang, id, "agents")} className={`${smallButton} shrink-0 border-primary-purple! text-primary-purple`}>{o.ask}</Link>
            </div>
          </div>
        </article>
      </section>
    );
  }

  function history(current: EventDashboardData) {
    const date = (value: Date) => value.toLocaleDateString(locale, { day: "2-digit", month: "long", year: "numeric" });
    const rows = [
      ...current.orders.map((item) => ({
        key: `c${item.id}`,
        // Les références créées par le serveur font 26 caractères : on n'en montre que la fin.
        reference: item.reference.length === 26 ? `CMD-${item.reference.slice(-8)}` : item.reference,
        service: item.pack ? fill(o.packService, { name: item.pack.nom, n: item.quota_invitations }) : fill(o.customService, { n: item.quota_invitations }),
        sort: item.date_commande,
        date: date(parseEventDate(item.date_commande)),
        amount: money(item.montant, item.devise),
        status: item.statut,
      })),
      ...current.agentRequests.map((item) => ({
        key: `a${item.id}`,
        reference: `AGT-${item.id}`,
        service: fill(o.agentService, { n: item.nombre_agents }),
        sort: item.created_at ?? item.date_debut,
        date: date(parseEventDate(item.created_at ?? item.date_debut)),
        amount: item.montant ? money(item.montant, item.devise ?? "XAF") : o.toQuote,
        status: item.statut,
      })),
    ].sort((a, b) => b.sort.localeCompare(a.sort));
    const tone = (status: string) => (PAID.includes(status) ? "solid" : status.startsWith("ANNUL") || status.startsWith("REFUS") ? "error" : "soft");

    return (
      <section className={panel}>
        <div className="border-b border-outline-light p-gutter-md sm:p-gutter-lg">
          <SectionTitle title={o.history} hint={o.historyHint} />
        </div>
        {rows.length === 0 ? (
          <p className="p-gutter-lg font-body text-body-sm text-muted-light">{o.historyEmpty}</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-outline-light bg-light-lavender/50 font-label text-label-sm text-muted-light">
                    <th className="py-3.5 pr-3 pl-gutter-lg">{o.cols.reference}</th>
                    <th className="px-3 py-3.5">{o.cols.service}</th>
                    <th className="px-3 py-3.5">{o.cols.date}</th>
                    <th className="px-3 py-3.5">{o.cols.amount}</th>
                    <th className="py-3.5 pr-gutter-lg pl-3 text-right">{o.cols.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-light font-body text-body-sm">
                  {rows.map((row) => (
                    <tr key={row.key}>
                      <td className="py-4 pr-3 pl-gutter-lg font-mono text-mono-sm whitespace-nowrap text-primary-purple">{row.reference}</td>
                      <td className="px-3 py-4 font-title text-title-md">{row.service}</td>
                      <td className="px-3 py-4 whitespace-nowrap text-muted-light">{row.date}</td>
                      <td className="px-3 py-4 font-label text-label-md whitespace-nowrap tabular-nums">{row.amount}</td>
                      <td className="py-4 pr-gutter-lg pl-3 text-right"><Badge tone={tone(row.status)}>{statusLabel(row.status)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-outline-light lg:hidden">
              {rows.map((row) => (
                <article key={row.key} className="flex flex-col gap-gutter-xs p-gutter-md">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary-purple">{row.reference}</span>
                    <Badge tone={tone(row.status)}>{statusLabel(row.status)}</Badge>
                  </div>
                  <p className="font-title text-title-md">{row.service}</p>
                  <span className="font-body text-body-sm text-muted-light">{row.date} • {row.amount}</span>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  const actions = (
    <button type="button" disabled={!data || !packs?.length} onClick={() => setChoice(packs?.[0]?.id ?? null)} className={`${gradientButton} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}>
      <ShoppingCart size={18} aria-hidden="true" /> {o.order}
    </button>
  );

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={data?.event.nom} active="orders" title={o.title} subtitle={o.subtitle} actions={actions}>
      {notice && <Notice message={notice.text} error={notice.error} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />
      {data && (
        <>
          {summary(data)}
          {services(data)}
          {history(data)}
        </>
      )}

      {selected && data && (
        <Modal title={o.modal.title} closeLabel={c.close} onClose={() => setChoice(null)}>
          <Field label={o.modal.pack}>
            <select value={selected.id} onChange={(event) => setChoice(Number(event.target.value))} className={input}>
              {packs?.map((pack) => <option key={pack.id} value={pack.id}>{pack.nom}</option>)}
            </select>
          </Field>
          <p className="font-body text-body-md">{fill(o.modal.text, { n: selected.quota_invitations, agents: selected.nb_agents_autorises, price: money(selected.prix, selected.devise) })}</p>
          {duplicate && <p role="alert" className="font-label text-label-md text-error">{o.modal.duplicate}</p>}
          <p className="font-body text-body-sm text-muted-light">{o.modal.note}</p>
          <SalesTermsNotice lang={lang} t={o.modal.terms} />
          <div className="flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setChoice(null)} className="cursor-pointer rounded-full border border-outline-light px-gutter-md py-2.5 font-label text-label-md">{c.cancel}</button>
            <button type="button" disabled={sending} onClick={() => void order()} className={`${gradientButton} cursor-pointer disabled:opacity-60`}>{sending ? o.modal.sending : o.modal.confirm}</button>
          </div>
        </Modal>
      )}
    </EventShell>
  );
}
