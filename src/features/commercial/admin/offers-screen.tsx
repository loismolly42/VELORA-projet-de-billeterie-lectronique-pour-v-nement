"use client";

import { BadgeCheck, Boxes, Crown, Eye, Pause, Pencil, Play, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { fetchAll } from "@/features/event-management/api";
import { Badge, fill, Notice } from "@/features/event-management/components/ui";
import type { Order, Pack } from "@/features/event-management/types";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { ModelRecord } from "@/features/invitation-templates/types";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { apiClient } from "@/lib/api/client";
import { parseApiError } from "@/lib/api/errors";
import { money, useCommerce } from "./data";

const load = () => Promise.all([fetchAll<Pack>("/packs"), fetchAll<Order>("/commandes"), fetchAll<ModelRecord>("/modeles-invitations")]);
const iconButton = `${ghostButton} h-8 w-8`;
const label = "mb-1 block font-label text-label-sm text-muted-light";

type Dialog = { kind: "form"; pack: Pack | null } | { kind: "details" | "remove"; pack: Pack };

// Offres et packs (maquette « VELORA Admin — Offres et packs »).
export function OffersScreen({ lang }: { lang: Locale }) {
  const t = adminTexts(lang).offers;
  const { data, failed, reload } = useCommerce(load);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState<{ message: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const [packs, orders, models] = data ?? [[], [], []];
  const paid = orders.filter((order) => order.statut === "PAYEE");
  const revenue = paid.reduce((sum, order) => sum + Number(order.montant), 0);
  const uses = (pack: Pack) => paid.filter((order) => order.pack_id === pack.id);
  const top = [...packs].sort((a, b) => uses(b).length - uses(a).length)[0];
  const topUses = top ? uses(top) : [];
  const share = revenue ? Math.round((topUses.reduce((sum, order) => sum + Number(order.montant), 0) / revenue) * 100) : 0;
  const reserved = (pack: Pack) => models.filter((model) => model.pack_ids?.includes(pack.id)).map((model) => model.nom);
  const rows = packs
    .filter((pack) => (!status || pack.statut === status) && pack.nom.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(a.prix) - Number(b.prix));

  async function act(action: () => Promise<unknown>, done: string) {
    setBusy(true);
    try {
      await action();
      await reload();
      setNotice({ message: done });
    } catch (cause) {
      const { message, status: code } = parseApiError(cause);
      setNotice({ message: code === 409 && message ? message : t.error, error: true });
    }
    setBusy(false);
    setDialog(null);
  }

  const badge = (pack: Pack) => <Badge tone={pack.statut === "ACTIF" ? "soft" : "outline"}>{t.status[pack.statut as keyof typeof t.status] ?? pack.statut}</Badge>;

  const actions = (pack: Pack) => (
    <div className="flex flex-wrap items-center justify-end gap-gutter-xs">
      <button type="button" onClick={() => setDialog({ kind: "details", pack })} className={`${ghostButton} ${small}`}><Eye size={14} aria-hidden="true" /> {t.details}</button>
      <button type="button" aria-label={fill(t.edit, { name: pack.nom })} title={fill(t.edit, { name: pack.nom })} onClick={() => setDialog({ kind: "form", pack })} className={iconButton}><Pencil size={14} aria-hidden="true" /></button>
      <button
        type="button"
        disabled={busy}
        aria-label={fill(pack.statut === "ACTIF" ? t.deactivate : t.activate, { name: pack.nom })}
        title={fill(pack.statut === "ACTIF" ? t.deactivate : t.activate, { name: pack.nom })}
        onClick={() => void act(() => apiClient.patch(`/packs/${pack.id}`, { statut: pack.statut === "ACTIF" ? "INACTIF" : "ACTIF" }), t.saved)}
        className={iconButton}
      >
        {pack.statut === "ACTIF" ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
      </button>
      <button type="button" aria-label={fill(t.remove, { name: pack.nom })} title={fill(t.remove, { name: pack.nom })} onClick={() => setDialog({ kind: "remove", pack })} className={iconButton}><Trash2 size={14} aria-hidden="true" /></button>
    </div>
  );

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg-mobile sm:text-headline-lg">{t.title}</h1>
          <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
        </div>
        <button type="button" disabled={!data} onClick={() => setDialog({ kind: "form", pack: null })} className={`${primaryButton} ${medium}`}><Plus size={16} aria-hidden="true" /> {t.create}</button>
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
            <KpiCard label={t.kpi.total} value={String(packs.length)} note={t.kpi.totalNote} icon={Boxes} />
            <KpiCard label={t.kpi.active} value={String(packs.filter((pack) => pack.statut === "ACTIF").length)} note={t.kpi.activeNote} icon={BadgeCheck} tone="bg-success/15 text-on-success" />
            <KpiCard label={t.kpi.orders} value={String(paid.length)} note={t.kpi.ordersNote} icon={ShoppingBag} />
            <KpiCard label={t.kpi.top} value={topUses.length ? top.nom : "—"} note={topUses.length ? fill(t.kpi.topNote, { n: topUses.length, p: share }) : t.kpi.none} icon={Crown} />
          </ul>

          <section className={`${surface} overflow-hidden`}>
            <div className="flex flex-col gap-gutter-sm border-b border-outline-light p-gutter-md lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-display text-title-lg">{t.table.title}</h2>
                <p className="font-body text-body-sm text-muted-light">{t.table.subtitle}</p>
              </div>
              <div className="flex flex-col gap-gutter-sm sm:flex-row">
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.table.search} aria-label={t.table.search} className={`${field} sm:w-64!`} />
                <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t.table.allStatuses} className={`${field} sm:w-auto!`}>
                  <option value="">{t.table.allStatuses}</option>
                  <option value="ACTIF">{t.status.ACTIF}</option>
                  <option value="INACTIF">{t.status.INACTIF}</option>
                </select>
              </div>
            </div>

            {rows.length === 0 ? (
              <p className="p-gutter-xl text-center font-body text-body-sm text-muted-light">{t.table.empty}</p>
            ) : (
              <>
                <div className="hidden overflow-x-auto xl:block">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-outline-light bg-surface-lavender/40 font-label text-label-sm text-muted-light">
                        {[t.table.name, t.table.quota, t.table.agents, t.table.models, t.table.price, t.table.status, t.table.uses].map((name) => <th key={name} className="px-3 py-2 first:pl-gutter-md">{name}</th>)}
                        <th className="py-2 pr-gutter-md text-right">{t.table.actions}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-light font-body text-body-sm">
                      {rows.map((pack) => (
                        <tr key={pack.id}>
                          <td className="px-3 py-3 pl-gutter-md font-semibold">{pack.nom}</td>
                          <td className="px-3 py-3 whitespace-nowrap">{fill(t.people, { n: pack.quota_invitations })}</td>
                          <td className="px-3 py-3 tabular-nums">{pack.nb_agents_autorises}</td>
                          <td className="px-3 py-3">{reserved(pack).join(", ") || t.noModel}</td>
                          <td className="px-3 py-3 font-semibold whitespace-nowrap">{money(pack.prix, lang, pack.devise)}</td>
                          <td className="px-3 py-3">{badge(pack)}</td>
                          <td className="px-3 py-3 tabular-nums">{uses(pack).length}</td>
                          <td className="py-3 pr-gutter-md">{actions(pack)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-outline-light xl:hidden">
                  {rows.map((pack) => (
                    <li key={pack.id} className="flex flex-col gap-gutter-sm p-gutter-md font-body text-body-sm">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <span className="font-semibold break-words">{pack.nom}</span>
                        {badge(pack)}
                      </div>
                      <p className="text-muted-light">{fill(t.people, { n: pack.quota_invitations })} • {t.table.agents} : {pack.nb_agents_autorises} • {t.table.uses} : {uses(pack).length}</p>
                      <p className="font-semibold">{money(pack.prix, lang, pack.devise)}</p>
                      {actions(pack)}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}

      {dialog?.kind === "form" && (
        <PackForm lang={lang} pack={dialog.pack} onClose={() => setDialog(null)} onSaved={async () => { setDialog(null); await reload(); setNotice({ message: t.saved }); }} />
      )}
      {dialog?.kind === "details" && (
        <AdminModal title={dialog.pack.nom} subtitle={dialog.pack.description ?? undefined} closeLabel={t.close} onClose={() => setDialog(null)}>
          <dl className="mt-gutter-md grid gap-gutter-sm font-body text-body-sm sm:grid-cols-2">
            {[
              [t.table.price, money(dialog.pack.prix, lang, dialog.pack.devise)], [t.table.quota, fill(t.people, { n: dialog.pack.quota_invitations })],
              [t.table.agents, String(dialog.pack.nb_agents_autorises)], [t.table.uses, String(uses(dialog.pack).length)],
              [t.table.status, t.status[dialog.pack.statut as keyof typeof t.status] ?? dialog.pack.statut], [t.table.models, reserved(dialog.pack).join(", ") || t.noModel],
            ].map(([name, value]) => (
              <div key={name} className="rounded-sm border border-outline-light px-3 py-2">
                <dt className="font-label text-label-sm text-muted-light">{name}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-gutter-sm font-body text-body-sm text-muted-light">{t.modelsHint}</p>
        </AdminModal>
      )}
      {dialog?.kind === "remove" && (
        <AdminModal title={fill(t.removeTitle, { name: dialog.pack.nom })} closeLabel={t.close} onClose={() => setDialog(null)}>
          <p className="mt-gutter-md font-body text-body-sm">{t.removeText}</p>
          <div className="mt-gutter-md flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setDialog(null)} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
            <button type="button" disabled={busy} onClick={() => void act(() => apiClient.delete(`/packs/${dialog.pack.id}`), t.removed)} className={`${ghostButton} ${medium} border-error text-error`}>{t.confirmRemove}</button>
          </div>
        </AdminModal>
      )}
    </>
  );
}

function PackForm({ lang, pack, onClose, onSaved }: { lang: Locale; pack: Pack | null; onClose: () => void; onSaved: () => Promise<void> }) {
  const t = adminTexts(lang).offers;
  const f = t.form;
  const [values, setValues] = useState({
    nom: pack?.nom ?? "",
    description: pack?.description ?? "",
    quota_invitations: pack ? String(pack.quota_invitations) : "",
    nb_agents_autorises: String(pack?.nb_agents_autorises ?? 0),
    prix: pack ? String(Number(pack.prix)) : "",
    statut: pack?.statut ?? "ACTIF",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof values) => (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value });

  async function save(event: FormEvent) {
    event.preventDefault();
    const whole = (value: string) => /^\d+$/.test(value.trim());
    if (!values.nom.trim() || !whole(values.quota_invitations) || !whole(values.nb_agents_autorises) || !(Number(values.prix) >= 0) || !values.prix.trim()) return setError(f.invalid);
    setBusy(true);
    setError("");
    const body = {
      nom: values.nom.trim(), description: values.description.trim() || null, statut: values.statut,
      quota_invitations: Number(values.quota_invitations), nb_agents_autorises: Number(values.nb_agents_autorises), prix: Number(values.prix),
    };
    try {
      if (pack) await apiClient.put(`/packs/${pack.id}`, body);
      else await apiClient.post("/packs", body);
      await onSaved();
    } catch (cause) {
      setError(Object.values(parseApiError(cause).fieldErrors)[0]?.[0] ?? t.error);
      setBusy(false);
    }
  }

  const number = (key: "quota_invitations" | "nb_agents_autorises" | "prix", name: string) => (
    <label className="block"><span className={label}>{name}</span><input type="number" min={0} inputMode="numeric" value={values[key]} onChange={set(key)} className={field} /></label>
  );

  return (
    <AdminModal title={pack ? f.editTitle : f.addTitle} subtitle={pack ? f.note : undefined} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={(event) => void save(event)} noValidate className="mt-gutter-md flex flex-col gap-gutter-md">
        {error && <p role="alert" className="font-body text-body-sm text-error">{error}</p>}
        <label className="block"><span className={label}>{f.name}</span><input maxLength={255} value={values.nom} onChange={set("nom")} className={field} /></label>
        <label className="block"><span className={label}>{f.description}</span><textarea rows={2} value={values.description} onChange={set("description")} className={field} /></label>
        <div className="grid gap-gutter-md sm:grid-cols-3">
          {number("quota_invitations", f.quota)}
          {number("nb_agents_autorises", f.agents)}
          {number("prix", f.price)}
        </div>
        <label className="block">
          <span className={label}>{f.status}</span>
          <select value={values.statut} onChange={set("statut")} className={field}>
            <option value="ACTIF">{t.status.ACTIF}</option>
            <option value="INACTIF">{t.status.INACTIF}</option>
          </select>
        </label>
        <div className="flex justify-between gap-gutter-sm border-t border-outline-light pt-gutter-sm">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
          <button type="submit" disabled={busy} className={`${primaryButton} ${medium}`}>{busy ? f.saving : f.save}</button>
        </div>
      </form>
    </AdminModal>
  );
}
