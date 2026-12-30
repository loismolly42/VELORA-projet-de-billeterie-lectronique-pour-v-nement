"use client";

import { Ban, Banknote, CircleCheck, Hourglass } from "lucide-react";
import { useState, type FormEvent } from "react";
import { fetchAll } from "@/features/event-management/api";
import { Badge, fill, Notice } from "@/features/event-management/components/ui";
import { parseEventDate } from "@/features/event-management/dates";
import type { Order } from "@/features/event-management/types";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import { parseApiError } from "@/lib/api/errors";
import { accountName, fetchPayments, money, useCommerce, type Account } from "./data";

type AdminOrder = Order & { utilisateur_id: number; evenement?: { nom: string } };
const load = () => Promise.all([fetchAll<AdminOrder>("/commandes"), fetchPayments(), fetchAll<Account>("/users")]);
const PER_PAGE = 15;

type Dialog = { kind: "pay" | "cancel"; order: AdminOrder };

/** Commandes des organisateurs et validation manuelle des paiements. */
export function OrdersScreen({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).orders;
  const { data, failed, reload } = useCommerce(load);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  const [orders, payments, accounts] = data ?? [[], [], []];
  const people = new Map(accounts.map((account) => [account.id, account]));
  const organiser = (order: AdminOrder) => accountName(people.get(order.utilisateur_id));
  const eventName = (order: AdminOrder) => order.evenement?.nom ?? `#${order.evenement_id}`;
  const shortRef = (order: AdminOrder) => (order.reference.length === 26 ? `CMD-${order.reference.slice(-8)}` : order.reference);
  const of = (value: string) => orders.filter((order) => order.statut === value);
  const total = (list: { montant: string }[]) => list.reduce((sum, item) => sum + Number(item.montant), 0);
  const needle = query.trim().toLowerCase();
  const filtered = orders
    .filter((order) => (!status || order.statut === status) && (!needle || `${shortRef(order)} ${organiser(order)} ${eventName(order)}`.toLowerCase().includes(needle)))
    // Les paiements à valider d'abord, puis les plus récentes.
    .sort((a, b) => Number(b.statut === "EN_ATTENTE") - Number(a.statut === "EN_ATTENTE") || b.date_commande.localeCompare(a.date_commande));
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const open = (next: Dialog) => { setDialog(next); setMethod(""); setReference(""); setError(""); };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!dialog) return;
    setBusy(true);
    setError("");
    const paying = dialog.kind === "pay";
    try {
      if (paying) await apiClient.post(`/commandes/${dialog.order.id}/valider-paiement`, { methode: method, ...(reference.trim() && { reference_transaction: reference.trim() }) });
      else await apiClient.patch(`/commandes/${dialog.order.id}`, { statut: "ANNULEE" });
      setDialog(null);
      await reload();
      setNotice({ message: paying ? t.validated : t.cancelled });
    } catch (cause) {
      const { fieldErrors, message, status: code } = parseApiError(cause);
      setError(Object.values(fieldErrors)[0]?.[0] ?? (code === 409 && message ? message : t.error));
      // La commande a pu être réglée ailleurs entre-temps.
      if (code === 409) await reload();
    }
    setBusy(false);
  }

  const badge = (order: AdminOrder) => (
    <Badge tone={order.statut === "PAYEE" ? "solid" : order.statut === "EN_ATTENTE" ? "soft" : "error"}>{t.status[order.statut as keyof typeof t.status] ?? order.statut}</Badge>
  );

  const actions = (order: AdminOrder) => {
    if (order.statut === "EN_ATTENTE") {
      return (
        <div className="flex flex-wrap justify-end gap-gutter-xs">
          <button type="button" onClick={() => open({ kind: "pay", order })} className={`${primaryButton} ${small}`}>{t.validate}</button>
          <button type="button" onClick={() => open({ kind: "cancel", order })} className={`${ghostButton} ${small}`}>{t.cancelOrder}</button>
        </div>
      );
    }
    if (order.statut !== "PAYEE") return null;
    const payment = payments.find((item) => item.commande_id === order.id && item.statut === "PAYE");
    return (
      <span className="font-body text-body-sm text-muted-light">
        {payment ? fill(t.paidBy, { method: t.methods[payment.methode as keyof typeof t.methods] ?? payment.methode, ref: payment.reference_transaction ? ` • ${payment.reference_transaction}` : "" }) : t.noRecord}
      </span>
    );
  };

  const date = (order: AdminOrder) => parseEventDate(order.date_commande).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  const content = (order: AdminOrder) => fill(t.content, { n: order.quota_invitations, agents: order.nb_agents_autorises });

  return (
    <>
      <div>
        <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg">{t.title}</h1>
        <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
      </div>

      {notice && <Notice {...notice} closeLabel={t.close} onClose={() => setNotice(null)} />}
      {failed && (
        <p role="alert" className="flex flex-wrap items-center gap-gutter-sm font-body text-body-sm text-error">
          {t.loadError} <button type="button" onClick={() => void reload()} className={`${ghostButton} ${small}`}>{t.retry}</button>
        </p>
      )}
      {!data && !failed && <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>}

      {data && (
        <>
          <ul className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard label={t.kpi.pending} value={String(of("EN_ATTENTE").length)} note={fill(t.kpi.pendingNote, { amount: money(total(of("EN_ATTENTE")), lang) })} icon={Hourglass} />
            <KpiCard label={t.kpi.paid} value={String(of("PAYEE").length)} note={t.kpi.paidNote} icon={CircleCheck} tone="bg-success/15 text-on-success" />
            <KpiCard label={t.kpi.revenue} value={money(total(payments.filter((payment) => payment.statut === "PAYE" && payment.commande_id !== null)), lang)} note={t.kpi.revenueNote} icon={Banknote} />
            <KpiCard label={t.kpi.cancelled} value={String(of("ANNULEE").length)} note={t.kpi.cancelledNote} icon={Ban} tone="bg-error/10 text-error" />
          </ul>

          <section className={`${surface} overflow-hidden`}>
            <div className="flex flex-col gap-gutter-sm border-b border-outline-light p-gutter-md sm:flex-row">
              <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder={t.search} aria-label={t.search} className={field} />
              <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label={t.allStatuses} className={`${field} sm:w-auto!`}>
                <option value="">{t.allStatuses}</option>
                {Object.entries(t.status).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
              </select>
            </div>

            {shown.length === 0 ? (
              <p className="p-gutter-xl text-center font-body text-body-sm text-muted-light">{t.empty}</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto 2xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-surface-lavender/40 font-label text-label-sm text-muted-light">
                        {[t.cols.reference, t.cols.organiser, t.cols.event, t.cols.pack, t.cols.date, t.cols.amount, t.cols.status].map((name) => <th key={name} className="px-3 py-2 first:pl-gutter-md">{name}</th>)}
                        <th className="py-2 pr-gutter-md text-right">{t.cols.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {shown.map((order) => (
                        <tr key={order.id}>
                          <td className="px-3 py-3 pl-gutter-md font-mono text-mono-sm whitespace-nowrap text-primary">{shortRef(order)}</td>
                          <td className="px-3 py-3">{organiser(order)}</td>
                          <td className="px-3 py-3">{eventName(order)}</td>
                          <td className="px-3 py-3"><span className="block font-semibold">{order.pack?.nom ?? t.noPack}</span><span className="text-muted-light">{content(order)}</span></td>
                          <td className="px-3 py-3 whitespace-nowrap">{date(order)}</td>
                          <td className="px-3 py-3 font-semibold whitespace-nowrap">{money(order.montant, lang, order.devise)}</td>
                          <td className="px-3 py-3">{badge(order)}</td>
                          <td className="py-3 pr-gutter-md text-right">{actions(order)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-outline-light 2xl:hidden">
                  {shown.map((order) => (
                    <li key={order.id} className="flex flex-col gap-gutter-xs p-gutter-md font-body text-body-sm">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-mono text-mono-sm text-primary">{shortRef(order)}</span>
                        {badge(order)}
                      </div>
                      <p className="font-semibold break-words">{organiser(order)} — {eventName(order)}</p>
                      <p className="text-muted-light">{order.pack?.nom ?? t.noPack} • {content(order)} • {date(order)}</p>
                      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                        <span className="font-semibold">{money(order.montant, lang, order.devise)}</span>
                        {actions(order)}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {pages > 1 && (
              <div className="flex items-center justify-end gap-gutter-sm border-t border-outline-light p-gutter-sm">
                <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className={`${ghostButton} ${small}`}>‹</button>
                <span className="font-label text-label-sm tabular-nums">{current} / {pages}</span>
                <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} className={`${ghostButton} ${small}`}>›</button>
              </div>
            )}
          </section>
        </>
      )}

      {dialog && (
        <AdminModal
          title={dialog.kind === "pay" ? t.modal.title : t.cancelTitle}
          subtitle={dialog.kind === "pay" ? fill(t.modal.summary, { organiser: organiser(dialog.order), event: eventName(dialog.order) }) : undefined}
          closeLabel={t.close}
          onClose={() => setDialog(null)}
        >
          <form onSubmit={(event) => void submit(event)} className="mt-gutter-md flex flex-col gap-gutter-md font-body text-body-sm">
            {error && <p role="alert" className="text-error">{error}</p>}
            {dialog.kind === "pay" ? (
              <>
                <div className="rounded-sm border border-outline-light px-3 py-2">
                  <span className="block font-label text-label-sm text-muted-light">{t.modal.amount}</span>
                  <span className="font-display text-headline-md">{money(dialog.order.montant, lang, dialog.order.devise)}</span>
                  <span className="block text-muted-light">{dialog.order.pack?.nom ?? t.noPack} • {content(dialog.order)}</span>
                </div>
                <label className="block">
                  <span className="mb-1 block font-label text-label-sm text-muted-light">{t.modal.method}</span>
                  <select required value={method} onChange={(e) => setMethod(e.target.value)} className={field}>
                    <option value="">—</option>
                    {Object.entries(t.methods).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block font-label text-label-sm text-muted-light">{t.modal.reference}</span>
                  <input maxLength={255} value={reference} onChange={(e) => setReference(e.target.value)} className={field} />
                </label>
                <p className="text-muted-light">{t.modal.note}</p>
              </>
            ) : (
              <p>{fill(t.cancelText, { organiser: organiser(dialog.order), event: eventName(dialog.order) })}</p>
            )}
            <div className="flex justify-between gap-gutter-sm border-t border-outline-light pt-gutter-sm">
              <button type="button" onClick={() => setDialog(null)} className={`${ghostButton} ${medium}`}>{dialog.kind === "pay" ? t.cancel : t.back}</button>
              <button type="submit" disabled={busy} className={`${primaryButton} ${medium}`}>
                {dialog.kind === "pay" ? (busy ? t.modal.sending : t.modal.confirm) : t.confirmCancel}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
}
