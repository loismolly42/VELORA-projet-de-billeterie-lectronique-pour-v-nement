"use client";

import { Ban, BadgeCheck, Building2, CircleCheck, Download, Eye, History, Pencil, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { initialsOf } from "@/components/organizer/shell-frame";
import { useCommerce } from "@/features/commercial/admin/data";
import { Badge, fill, Notice } from "@/features/event-management/components/ui";
import { SearchBox, Select, Table } from "@/features/invitation-management/admin/tables";
import { AdminModal, field, ghostButton, KpiCard, medium, primaryButton, small, surface } from "@/features/invitation-templates/admin/ui";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";
import { activity, fullName, hasRole, loadUsers, toCsv, type Account, type Entry } from "./data";
import { StatusDialog, UserForm } from "./user-dialogs";

type Dialog = { kind: "add" } | { kind: "view" | "edit" | "status"; user: Account } | { kind: "history"; user?: Account };
const DAY = 86_400_000;

/** Vue d'ensemble des comptes (maquette « Gestion des utilisateurs »). */
export function AdminUsersScreen({ lang, currentUserId }: { lang: Locale; currentUserId: number }) {
  const t = adminTexts(lang).accounts;
  const locale = lang === "fr" ? "fr-FR" : "en-GB";
  const { data, failed, reload } = useCommerce(loadUsers);
  const [filters, setFilters] = useState({ search: "", role: "", status: "", period: "" });
  const [sort, setSort] = useState<"created" | "name">("created");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [notice, setNotice] = useState("");
  const set = (patch: Partial<typeof filters>) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); setSelected(new Set()); };

  const title = (
    <div>
      <h1 className="font-display text-headline-md">{t.title}</h1>
      <p className="font-body text-body-sm text-muted-light">{t.subtitle}</p>
    </div>
  );
  if (!data) {
    return (
      <>
        {title}
        {failed ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-gutter-md rounded-base border border-error/40 bg-error/10 p-gutter-md text-error">
            <span className="font-body text-body-sm">{t.loadError}</span>
            <button type="button" onClick={() => void reload()} className={`${ghostButton} ${medium}`}>{t.retry}</button>
          </div>
        ) : <p role="status" className="font-body text-body-sm text-muted-light">{t.loading}</p>}
      </>
    );
  }

  const { users, roles } = data;
  const now = new Date();
  const created = (user: Account) => new Date(user.created_at);
  const inMonth = (user: Account, offset: number) => {
    const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    return created(user).getFullYear() === month.getFullYear() && created(user).getMonth() === month.getMonth();
  };
  const thisMonth = users.filter((u) => inMonth(u, 0));
  const lastMonth = users.filter((u) => inMonth(u, 1)).length;
  const trend = lastMonth ? fill(t.kpi.trend, { p: `${thisMonth.length >= lastMonth ? "+" : ""}${Math.round(((thisMonth.length - lastMonth) / lastMonth) * 100)}` }) : t.kpi.noCompare;
  const byRole = (code: string, label: string, icon: typeof Users) => ({
    label, icon, value: String(users.filter((u) => hasRole(u, code)).length), note: fill(t.kpi.added, { n: thisMonth.filter((u) => hasRole(u, code)).length }),
  });
  const kpis = [
    { label: t.kpi.total, icon: Users, value: users.length.toLocaleString(locale), note: fill(t.kpi.added, { n: thisMonth.length }) },
    byRole("ORGANISATEUR", t.kpi.organisers, Building2),
    byRole("AGENT", t.kpi.agents, BadgeCheck),
    { label: t.kpi.fresh, icon: UserPlus, value: String(thisMonth.length), note: trend },
  ];

  const roleName = (code: string, fallback: string) => t.roles[code as keyof typeof t.roles] ?? fallback;
  const typeOf = (user: Account) => user.roles?.map((r) => roleName(r.code, r.nom)).join(", ") || t.noRole;
  const statusName = (value: string) => t.statuses[value as keyof typeof t.statuses] ?? value;
  const day = (value: Date) => value.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  const moment = (value: Date) => value.toLocaleString(locale, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  const needle = filters.search.trim().toLocaleLowerCase();
  const found = users
    .filter((u) => `${fullName(u)} ${u.email} ${u.telephone ?? ""}`.toLocaleLowerCase().includes(needle)
      && (!filters.role || (filters.role === "NONE" ? !u.roles?.length : hasRole(u, filters.role)))
      && (!filters.status || u.statut === filters.status)
      && (!filters.period || (filters.period === "7" || filters.period === "30"
        ? now.getTime() - created(u).getTime() <= Number(filters.period) * DAY
        : String(created(u).getFullYear()) === filters.period)))
    .sort((a, b) => (sort === "name" ? fullName(a).localeCompare(fullName(b)) : b.created_at.localeCompare(a.created_at)));
  const years = [...new Set(users.map((u) => created(u).getFullYear()))].sort().reverse();
  const statuses = [...new Set(["ACTIF", "SUSPENDU", ...users.map((u) => u.statut)])];

  const activeAdmins = users.filter((u) => u.statut === "ACTIF" && hasRole(u, "ADMIN")).length;
  // Le serveur ne protège pas ces deux cas : ne pas se bloquer soi-même ni perdre le dernier administrateur.
  const locked = (user: Account) => (user.id === currentUserId ? t.selfLocked : user.statut === "ACTIF" && hasRole(user, "ADMIN") && activeAdmins <= 1 ? t.lastAdmin : "");

  function download() {
    const list = selected.size ? found.filter((u) => selected.has(u.id)) : found;
    const rows = [t.csv, ...list.map((u) => [u.prenom ?? "", u.nom, u.email, u.telephone ?? "", typeOf(u), statusName(u.statut), day(created(u))])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" }));
    link.download = `velora-${t.fileName}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice(fill(t.exported, { n: list.length }));
  }

  const toggle = (id: number) => setSelected((current) => {
    const next = new Set(current);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const allSelected = found.length > 0 && found.every((u) => selected.has(u.id));
  const saved = async (message: string) => { setDialog(null); await reload(); setNotice(message); };

  const avatar = (user: Account) => (
    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-label text-label-md text-pure-white">{initialsOf(fullName(user))}</span>
  );
  const statusBadge = (user: Account) => <Badge tone={user.statut === "ACTIF" ? "soft" : "error"}>{statusName(user.statut)}</Badge>;
  const icon = `${ghostButton} h-8 w-8`;

  const actions = (user: Account) => {
    const reason = locked(user);
    const active = user.statut === "ACTIF";
    const label = (text: string, title = text) => ({ "aria-label": `${text} : ${fullName(user)}`, title });
    return (
      <span key="x" className="flex flex-wrap justify-end gap-1">
        <button type="button" onClick={() => setDialog({ kind: "view", user })} {...label(t.view)} className={icon}><Eye size={15} aria-hidden="true" /></button>
        <button type="button" onClick={() => setDialog({ kind: "edit", user })} {...label(t.edit)} className={icon}><Pencil size={15} aria-hidden="true" /></button>
        <button type="button" disabled={Boolean(reason)} onClick={() => setDialog({ kind: "status", user })} {...label(active ? t.suspend.action : t.activate.action, reason || undefined)} className={`${icon} ${active ? "text-error" : ""}`}>
          {active ? <Ban size={15} aria-hidden="true" /> : <CircleCheck size={15} aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => setDialog({ kind: "history", user })} {...label(t.history)} className={icon}><History size={15} aria-hidden="true" /></button>
      </span>
    );
  };

  const entries = activity(data);
  const byId = new Map(users.map((u) => [u.id, u]));
  const timeline = (list: Entry[], withUser: boolean) => (
    <ul className="divide-y divide-outline-light">
      {list.map((entry, i) => {
        const user = byId.get(entry.userId);
        return (
          <li key={i} className="flex flex-wrap items-center justify-between gap-gutter-sm py-gutter-sm">
            <span className="min-w-0 font-body text-body-sm break-words">
              {withUser && <strong>{user ? fullName(user) : "—"} • </strong>}
              {entry.kind === "audit" ? entry.label : fill(t.entries[entry.kind], { label: entry.label })}
              <time dateTime={entry.at.toISOString()} className="block font-label text-label-sm text-muted-light">{moment(entry.at)}</time>
            </span>
            {withUser && user && <button type="button" onClick={() => setDialog({ kind: "history", user })} aria-label={`${t.seeHistory} : ${fullName(user)}`} className="cursor-pointer font-label text-label-sm text-primary hover:underline">{t.seeHistory}</button>}
          </li>
        );
      })}
    </ul>
  );
  const line = (label: string, value: string | number) => (
    <div className="flex flex-wrap justify-between gap-gutter-xs border-b border-outline-light py-gutter-xs last:border-0">
      <dt className="text-muted-light">{label}</dt>
      <dd className="font-semibold break-all">{value}</dd>
    </div>
  );

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        {title}
        <div className="flex w-full flex-wrap items-center gap-gutter-sm sm:w-auto">
          <SearchBox label={t.search} value={filters.search} onChange={(search) => set({ search })} />
          <button type="button" disabled={!found.length} onClick={download} className={`${ghostButton} ${medium}`}><Download size={15} aria-hidden="true" /> {selected.size ? fill(t.exportSelected, { n: selected.size }) : t.export}</button>
          <button type="button" onClick={() => setDialog({ kind: "add" })} className={`${primaryButton} ${medium}`}><UserPlus size={15} aria-hidden="true" /> {t.add}</button>
        </div>
      </header>
      {notice && <Notice message={notice} closeLabel={t.close} onClose={() => setNotice("")} />}

      <ul aria-label={t.stats} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => <KpiCard key={kpi.label} {...kpi} />)}
      </ul>

      <section aria-label={t.list} className={`${surface} p-gutter-md`}>
        <div className="mb-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex w-full flex-col gap-gutter-xs sm:w-auto sm:flex-row sm:flex-wrap">
            <Select label={t.columns.type} all={t.allTypes} value={filters.role} onChange={(role) => set({ role })} items={[...roles.map((r): [string, string] => [r.code, roleName(r.code, r.nom)]), ["NONE", t.noRole]]} />
            <Select label={t.columns.status} all={t.allStatuses} value={filters.status} onChange={(status) => set({ status })} items={statuses.map((s): [string, string] => [s, statusName(s)])} />
            <select aria-label={t.period} value={filters.period} onChange={(e) => set({ period: e.target.value })} className={`${field} sm:w-auto`}>
              <option value="">{t.allPeriods}</option>
              <option value="7">{t.days7}</option>
              <option value="30">{t.days30}</option>
              {years.map((year) => <option key={year} value={year}>{fill(t.year, { y: year })}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <label className="flex items-center gap-gutter-xs font-label text-label-sm">
              <input type="checkbox" checked={allSelected} disabled={!found.length} onChange={() => setSelected(allSelected ? new Set() : new Set(found.map((u) => u.id)))} className="h-4 w-4 accent-primary" />
              {t.selectAll}
            </label>
            <label className="flex items-center gap-gutter-xs font-label text-label-sm whitespace-nowrap text-muted-light">
              {t.sortBy}
              <select value={sort} onChange={(e) => { setSort(e.target.value as "created" | "name"); setPage(1); }} className={`${field} w-auto text-on-surface-light`}>
                <option value="created">{t.sorts.created}</option>
                <option value="name">{t.sorts.name}</option>
              </select>
            </label>
          </div>
        </div>
        <Table
          t={{ empty: t.noMatch, showing: t.showing, pagination: t.pagination, previous: t.previous, next: t.next }}
          rows={found} page={page} setPage={setPage}
          columns={[t.columns.select, t.columns.user, t.columns.contact, t.columns.type, t.columns.created, t.columns.status, t.columns.actions]}
          cells={(user) => [
            <input key="c" type="checkbox" checked={selected.has(user.id)} onChange={() => toggle(user.id)} aria-label={`${t.columns.select} : ${fullName(user)}`} className="h-4 w-4 accent-primary" />,
            <span key="u" className="flex items-center gap-gutter-sm">{avatar(user)}<span className="font-semibold">{fullName(user)}</span></span>,
            <span key="m" className="min-w-0 break-all">{user.email}{user.telephone && <span className="block font-mono text-mono-sm whitespace-nowrap text-muted-light">{user.telephone}</span>}</span>,
            <span key="t"><Badge tone={hasRole(user, "ADMIN") ? "solid" : "soft"}>{typeOf(user)}</Badge></span>,
            <span key="d" className="tabular-nums">{day(created(user))}</span>,
            <span key="s">{statusBadge(user)}</span>,
            actions(user),
          ]}
        />
      </section>

      <section aria-label={t.recent} className={`${surface} p-gutter-md sm:p-gutter-lg`}>
        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div>
            <h2 className="font-display text-title-lg">{t.recent}</h2>
            <p className="font-body text-body-sm text-muted-light">{t.recentHint}</p>
          </div>
          <button type="button" onClick={() => setDialog({ kind: "history" })} className={`${ghostButton} ${small}`}>{t.fullHistory}</button>
        </div>
        {timeline(entries.slice(0, 6), true)}
      </section>

      {dialog?.kind === "add" && <UserForm t={t} roles={roles} self={false} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog?.kind === "edit" && <UserForm t={t} roles={roles} user={dialog.user} self={dialog.user.id === currentUserId} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog?.kind === "status" && <StatusDialog t={t} user={dialog.user} onClose={() => setDialog(null)} onSaved={saved} />}
      {dialog?.kind === "view" && (() => {
        const user = dialog.user;
        const owned = data.organisations.filter((o) => o.utilisateur_responsable_id === user.id);
        const ids = new Set(owned.map((o) => o.id));
        return (
          <AdminModal title={t.profile.title} closeLabel={t.close} onClose={() => setDialog(null)}>
            <div className="mt-gutter-sm flex items-center gap-gutter-sm">
              {avatar(user)}
              <p className="font-display text-title-md">{fullName(user)}</p>
              {statusBadge(user)}
            </div>
            <dl className="mt-gutter-sm font-body text-body-sm">
              {line(t.columns.type, typeOf(user))}
              {line(t.form.email, user.email)}
              {line(t.form.phone, user.telephone || "—")}
              {line(t.columns.created, day(created(user)))}
              {line(t.profile.organisations, owned.map((o) => o.nom).join(", ") || "—")}
              {line(t.profile.events, data.events.filter((e) => ids.has(e.organisation_id)).length)}
            </dl>
          </AdminModal>
        );
      })()}
      {dialog?.kind === "history" && (
        <AdminModal wide title={dialog.user ? fill(t.historyOf, { name: fullName(dialog.user) }) : t.fullHistory} subtitle={t.recentHint} closeLabel={t.close} onClose={() => setDialog(null)}>
          {timeline(dialog.user ? entries.filter((e) => e.userId === dialog.user!.id) : entries.slice(0, 100), !dialog.user)}
        </AdminModal>
      )}
    </>
  );
}
