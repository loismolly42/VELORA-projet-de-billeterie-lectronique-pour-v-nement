"use client";

import { Banknote, Bell, CalendarDays, CheckCheck, CircleAlert, Mail, PartyPopper, ScanLine, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge, fill, Notice } from "@/features/event-management/components/ui";
import { SearchBox, Select } from "@/features/invitation-management/admin/tables";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { fetchAlerts, markRead, removeAlert, setRead, type Alert, type AlertPage, type Filters } from "./data";

const ICONS = { UTILISATEURS: Users, COMMERCIAL: Banknote, EVENEMENTS: PartyPopper, INVITATIONS: ScanLine };
const EMPTY: Filters = { q: "", categorie: "", priorite: "", lue: "", periode: "" };

export function AdminNotificationsScreen({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).alerts;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const [filters, setFilters] = useState(EMPTY);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<AlertPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Alert | null>(null);
  const [removing, setRemoving] = useState<Alert | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const request = useRef(0);

  const load = useCallback(() => {
    const current = ++request.current;
    return fetchAlerts(filters, page).then(
      (next) => {
        // Une réponse plus ancienne arrivée en retard est ignorée.
        if (current !== request.current) return;
        // La dernière page a pu se vider après une suppression.
        if (page > next.meta.last_page) return setPage(next.meta.last_page);
        setResult(next);
        setFailed(false);
      },
      () => { if (current === request.current) setFailed(true); },
    );
  }, [filters, page]);
  useEffect(() => { void load(); }, [load]);

  const set = (patch: Partial<Filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); setSelected(new Set()); };
  useEffect(() => {
    if (search === filters.q) return;
    const timer = window.setTimeout(() => set({ q: search }), 300);
    return () => window.clearTimeout(timer);
  }, [search, filters.q]);

  /** Exécute une action puis recharge ; l'échec est signalé. */
  async function act(action: () => Promise<unknown>, done?: string) {
    try {
      await action();
      await load();
      if (done) setNotice({ message: done });
      return true;
    } catch {
      setNotice({ message: t.error, error: true });
      return false;
    }
  }

  const title = (alert: Alert) => t.codes[alert.code as keyof typeof t.codes]?.title ?? alert.titre;
  const message = (alert: Alert) => {
    const code = t.codes[alert.code as keyof typeof t.codes];
    // Même référence courte que sur l'écran des commandes.
    const reference = alert.reference?.length === 26 ? `CMD-${alert.reference.slice(-8)}` : (alert.reference ?? "");
    return code ? fill(code.message, { entite: alert.entite, reference, montant: alert.montant ?? "", nombre: alert.nombre ?? 0 }) : alert.message;
  };
  const moment = (value: string) => new Date(value).toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const link = (alert: Alert) => {
    if (alert.entite_type === "utilisateur") return `/${lang}/admin/utilisateurs`;
    if (alert.entite_type === "commande") return `/${lang}/admin/commandes`;
    if (alert.entite_type === "evenement" && alert.entite_id) return `/${lang}/admin/evenements/${alert.entite_id}`;
    return null;
  };
  const priority = (alert: Alert) => <Badge tone={alert.priorite === "CRITIQUE" ? "error" : alert.priorite === "IMPORTANTE" ? "solid" : "outline"}>{t.priorities[alert.priorite]}</Badge>;

  function open(alert: Alert) {
    setDetail(alert);
    if (!alert.lue) void act(() => setRead(alert.id, true));
  }

  const header = (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div>
        <h1 className="font-display text-headline-md">{t.title}</h1>
        <p className="font-body text-body-sm text-muted-light">{t.subtitle}</p>
      </div>
      {result && (
        <button type="button" disabled={!result.compteurs.non_lues} onClick={() => void act(() => markRead(), t.allDone)} className={`${primaryButton} ${medium}`}>
          <CheckCheck size={15} aria-hidden="true" /> {t.markAll}
        </button>
      )}
    </header>
  );

  if (!result) {
    return (
      <>
        {header}
        {failed ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span className="font-body text-body-sm">{t.loadError}</span>
            <button type="button" onClick={() => void load()} className={`${ghostButton} ${medium}`}>{t.retry}</button>
          </div>
        ) : <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>}
      </>
    );
  }

  const { data: alerts, meta, compteurs } = result;
  const filtered = Object.values(filters).some(Boolean);
  const number = (value: number) => value.toLocaleString(locale);
  const kpis = [
    { label: t.kpi.total, icon: Bell, value: number(compteurs.total), note: t.kpi.totalNote },
    { label: t.kpi.unread, icon: Mail, value: number(compteurs.non_lues), note: t.kpi.unreadNote },
    { label: t.kpi.important, icon: CircleAlert, value: number(compteurs.importantes), note: t.kpi.importantNote },
    { label: t.kpi.today, icon: CalendarDays, value: number(compteurs.aujourdhui), note: t.kpi.todayNote },
  ];
  const chosen = alerts.filter((a) => selected.has(a.id));
  const toggle = (id: string) => setSelected((current) => {
    const next = new Set(current);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const go = (next: number) => { setPage(next); setSelected(new Set()); };

  return (
    <>
      {header}
      {notice && <Notice message={notice.message} error={notice.error} closeLabel={t.close} onClose={() => setNotice(null)} />}
      {failed && <Notice message={t.loadError} error closeLabel={t.close} onClose={() => setFailed(false)} />}

      <ul aria-label={t.stats} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)}
      </ul>

      <section aria-label={t.filters} className={`${surface} flex flex-col gap-gutter-sm p-gutter-md lg:flex-row lg:flex-wrap lg:items-center`}>
        <SearchBox label={t.search} value={search} onChange={setSearch} />
        <Select label={t.category} all={t.allCategories} value={filters.categorie} onChange={(categorie) => set({ categorie })} items={Object.entries(t.categories)} />
        <Select label={t.priority} all={t.allPriorities} value={filters.priorite} onChange={(priorite) => set({ priorite })} items={Object.entries(t.priorities)} />
        <Select label={t.status} all={t.allStatuses} value={filters.lue} onChange={(lue) => set({ lue })} items={[["0", t.unread], ["1", t.read]]} />
        <select aria-label={t.period} value={filters.periode} onChange={(e) => set({ periode: e.target.value as Filters["periode"] })} className={`${field} sm:w-auto`}>
          <option value="">{t.allPeriods}</option>
          <option value="today">{t.today}</option>
          <option value="7">{t.week}</option>
        </select>
      </section>

      {chosen.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-base bg-surface-lavender px-gutter-md py-gutter-sm">
          <span role="status" className="font-label text-label-md">{fill(t.selected, { n: chosen.length })}</span>
          <span className="flex flex-wrap gap-gutter-xs">
            <button type="button" onClick={() => void act(() => markRead(chosen.map((a) => a.id)), t.selectionDone).then((ok) => ok && setSelected(new Set()))} className={`${primaryButton} ${small}`}>{t.markSelection}</button>
            <button type="button" onClick={() => setSelected(new Set())} className={`${ghostButton} ${small}`}>{t.clearSelection}</button>
          </span>
        </div>
      )}

      <section aria-label={t.list} className={`${surface} overflow-hidden`}>
        {alerts.length === 0 ? <p className="p-gutter-lg font-body text-body-sm text-muted-light">{filtered ? t.noMatch : t.empty}</p> : (
          <ul className="divide-y divide-outline-light">
            {alerts.map((alert) => {
              const Icon = ICONS[alert.categorie] ?? Bell;
              return (
                <li key={alert.id} className={`flex flex-col gap-gutter-sm p-gutter-md lg:flex-row lg:items-center lg:justify-between ${alert.lue ? "" : "bg-surface-lavender/30"}`}>
                  <div className="flex min-w-0 items-start gap-gutter-sm">
                    <input type="checkbox" checked={selected.has(alert.id)} onChange={() => toggle(alert.id)} aria-label={`${t.select} : ${title(alert)}`} className="mt-2.5 h-4 w-4 shrink-0 accent-primary" />
                    <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-base ${alert.priorite === "CRITIQUE" ? "bg-error/10 text-error" : "bg-surface-lavender text-primary"}`}><Icon size={18} /></span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-gutter-xs">
                        {!alert.lue && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-secondary" />}
                        <h2 className={`font-body text-body-sm ${alert.lue ? "font-medium" : "font-semibold"}`}>{title(alert)}</h2>
                        <Badge>{t.categories[alert.categorie] ?? alert.categorie}</Badge>
                        {priority(alert)}
                      </div>
                      <p className="font-body text-body-sm break-words text-muted-light">{message(alert)}</p>
                      <p className="font-label text-label-sm break-words text-muted-light">
                        {alert.entite && <>{t.entity} : {alert.entite} • </>}
                        <time dateTime={alert.created_at}>{moment(alert.created_at)}</time>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-gutter-xs">
                    <Badge tone={alert.lue ? "outline" : "soft"}>{alert.lue ? t.read : t.unread}</Badge>
                    <button type="button" onClick={() => open(alert)} aria-label={`${t.details} : ${title(alert)}`} className={`${primaryButton} ${small}`}>{t.details}</button>
                    <button type="button" onClick={() => void act(() => setRead(alert.id, !alert.lue))} className={`${ghostButton} ${small}`}>{alert.lue ? t.markUnread : t.markOne}</button>
                    <button type="button" onClick={() => setRemoving(alert)} aria-label={`${t.remove} : ${title(alert)}`} title={t.remove} className={`${ghostButton} h-8 w-8 text-error`}><Trash2 size={15} aria-hidden="true" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {meta.total > 0 && (
          <nav aria-label={t.pagination} className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-light p-gutter-md font-body text-body-sm">
            <span>{fill(t.showing, { from: meta.from ?? 0, to: meta.to ?? 0, total: meta.total })}</span>
            <span className="flex items-center gap-gutter-sm">
              <button type="button" disabled={meta.current_page <= 1} onClick={() => go(meta.current_page - 1)} className={`${ghostButton} ${small}`}>{t.previous}</button>
              <span className="tabular-nums">{meta.current_page} / {meta.last_page}</span>
              <button type="button" disabled={meta.current_page >= meta.last_page} onClick={() => go(meta.current_page + 1)} className={`${ghostButton} ${small}`}>{t.next}</button>
            </span>
          </nav>
        )}
      </section>

      {detail && (
        <AdminModal title={title(detail)} subtitle={moment(detail.created_at)} closeLabel={t.close} onClose={() => setDetail(null)}>
          <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap gap-gutter-xs"><Badge>{t.categories[detail.categorie] ?? detail.categorie}</Badge>{priority(detail)}</div>
            <p className="font-body text-body-sm break-words">{message(detail)}</p>
            {detail.entite && <p className="font-body text-body-sm break-words"><span className="text-muted-light">{t.concerned} : </span><strong>{detail.entite}</strong></p>}
            <div className="flex flex-wrap justify-end gap-gutter-xs">
              <button type="button" onClick={() => setDetail(null)} className={`${ghostButton} ${medium}`}>{t.close}</button>
              {link(detail) && <Link href={link(detail)!} onClick={() => setDetail(null)} className={`${primaryButton} ${medium}`}>{t.goTo}</Link>}
            </div>
          </div>
        </AdminModal>
      )}
      {removing && (
        <AdminModal title={t.removeTitle} closeLabel={t.close} onClose={() => setRemoving(null)}>
          <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
            <p className="font-body text-body-sm">{fill(t.removeText, { title: title(removing) })}</p>
            <div className="flex justify-end gap-gutter-xs">
              <button type="button" onClick={() => setRemoving(null)} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
              <button type="button" onClick={() => { const id = removing.id; setRemoving(null); setSelected((s) => new Set([...s].filter((x) => x !== id))); void act(() => removeAlert(id), t.removed); }} className={`${primaryButton} ${medium}`}>{t.confirmRemove}</button>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
