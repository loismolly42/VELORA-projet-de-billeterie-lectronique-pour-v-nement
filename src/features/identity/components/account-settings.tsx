"use client";

import { Bell, Contact, Info, Laptop, Save, Settings2, Shield, SlidersHorizontal, User as UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { OrganizerShell } from "@/components/organizer/organizer-shell";
import { gradientButton, initialsOf } from "@/components/organizer/shell-frame";
import { fetchAll } from "@/features/event-management/api";
import { persistLocale, switchLocalePath, withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { User } from "../types";
import { LogoutButton } from "./logout-button";

type Props = {
  lang: Locale;
  t: Dictionary["organizer"];
  logout: { label: string; pending: string };
  user: User;
};

const input =
  "w-full rounded-base border border-outline-light bg-pure-white px-4 py-2.5 font-body text-body-md disabled:cursor-not-allowed disabled:bg-light-lavender/60 disabled:text-muted-light read-only:bg-light-lavender/60";
const outline =
  "inline-flex items-center justify-center gap-gutter-xs rounded-full border border-outline-light bg-pure-white px-4 py-2 font-label text-label-md text-muted-light disabled:cursor-not-allowed disabled:opacity-60";

function Section({ id, title, hint, children }: { id: string; title: string; hint: string; children: ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-28 flex-col gap-gutter-lg rounded-lg border border-outline-light bg-pure-white p-gutter-lg shadow-sm sm:p-gutter-xl">
      <div className="border-b border-outline-light pb-gutter-md">
        <h2 className="font-headline text-headline-md">{title}</h2>
        <p className="font-body text-body-sm text-muted-light">{hint}</p>
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-md">{label}</span>
      {children}
    </label>
  );
}

// Paramètres du compte (maquette « VeloraAccountSettings »). L'API n'offre pas
// encore de modification du profil : seules la langue et la déconnexion agissent,
// le reste est affiché désactivé plutôt que de simuler un enregistrement.
export function AccountSettings({ lang, t, logout, user }: Props) {
  const a = t.accountPage;
  const router = useRouter();
  const [events, setEvents] = useState<{ id: number; nom: string }[]>([]);
  const name = [user.prenom, user.nom].filter(Boolean).join(" ");

  useEffect(() => {
    // Sert uniquement à l'accès rapide de la barre latérale.
    fetchAll<{ id: number; nom: string }>("/evenements").then(setEvents, () => setEvents([]));
  }, []);

  const sections = [
    ["profil", a.profile.nav, UserIcon],
    ["contact", a.contact.title, Contact],
    ["securite", a.security.nav, Shield],
    ["notifications", a.notifications.title, Bell],
    ["preferences", a.preferences.title, SlidersHorizontal],
    ["gestion", a.manage.title, Settings2],
  ] as const;

  return (
    <OrganizerShell
      lang={lang}
      t={t}
      logout={logout}
      userName={name}
      events={events}
      active="account"
      onCreate={() => router.push(withLocale(lang, "/espace/dashboard"))}
      title={t.account}
      subtitle={a.subtitle}
      actions={
        <button type="button" disabled title={t.soon} className={gradientButton}>
          <Save size={18} aria-hidden="true" /> {a.save}
        </button>
      }
    >
      <p className="flex items-start gap-gutter-sm rounded-base border border-outline-light bg-pure-white p-gutter-md font-body text-body-sm text-muted-light">
        <Info size={18} className="shrink-0 text-primary-purple" aria-hidden="true" /> {a.notice}
      </p>

      <div className="grid grid-cols-1 items-start gap-gutter-xl xl:grid-cols-12">
        <nav aria-label={a.sectionsLabel} className="flex gap-1 overflow-x-auto rounded-lg border border-outline-light bg-pure-white p-gutter-sm shadow-sm xl:sticky xl:top-28 xl:col-span-3 xl:flex-col">
          {sections.map(([key, label, Icon]) => (
            <a key={key} href={`#section-${key}`} className="flex shrink-0 items-center gap-gutter-sm rounded-base px-3.5 py-2.5 font-label text-label-md text-muted-light hover:bg-light-lavender hover:text-primary-purple">
              <Icon size={18} aria-hidden="true" /> {label}
            </a>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-gutter-xl xl:col-span-9">
          <Section id="section-profil" title={a.profile.title} hint={a.profile.hint}>
            <div className="flex flex-col gap-gutter-md rounded-md border border-outline-light bg-light-lavender/50 p-gutter-md sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-bright-violet to-primary-purple font-title text-title-lg text-pure-white">{initialsOf(name)}</span>
              <div className="flex-1">
                <p className="font-label text-label-md">{a.profile.photo}</p>
                <p className="font-body text-body-sm text-muted-light">{a.profile.photoHint}</p>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                <button type="button" disabled title={t.soon} className={outline}>{a.profile.changePhoto}</button>
                <button type="button" disabled title={t.soon} className={outline}>{a.profile.removePhoto}</button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <Field label={a.profile.firstName}><input className={input} readOnly value={user.prenom ?? ""} /></Field>
              <Field label={a.profile.lastName}><input className={input} readOnly value={user.nom} /></Field>
              <div className="sm:col-span-2"><Field label={a.profile.displayName}><input className={input} readOnly value={name} /></Field></div>
              <Field label={a.profile.birthDate}><input type="date" className={input} disabled /></Field>
              <Field label={a.profile.gender}><select className={input} disabled><option>—</option></select></Field>
            </div>
          </Section>

          <Section id="section-contact" title={a.contact.title} hint={a.contact.hint}>
            <Field label={a.contact.email}><input type="email" className={input} readOnly value={user.email} /></Field>
            <Field label={a.contact.phone}><input type="tel" className={input} readOnly value={user.telephone ?? ""} placeholder={a.contact.none} /></Field>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
              <Field label={a.contact.whatsapp}><input className={input} disabled /></Field>
              <Field label={a.contact.country}><input className={input} disabled /></Field>
              <Field label={a.contact.city}><input className={input} disabled /></Field>
            </div>
          </Section>

          <Section id="section-securite" title={a.security.title} hint={a.security.hint}>
            <fieldset disabled className="flex flex-col gap-gutter-md">
              <legend className="mb-gutter-md font-title text-title-md">{a.security.password}</legend>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                {[a.security.current, a.security.next, a.security.confirm].map((label) => (
                  <Field key={label} label={label}><input type="password" className={input} /></Field>
                ))}
              </div>
              <button type="button" title={t.soon} className={`${outline} self-start`}>{a.security.update}</button>
            </fieldset>
            <div className="flex flex-col gap-gutter-sm border-t border-outline-light pt-gutter-md">
              <h3 className="font-title text-title-md">{a.security.sessions}</h3>
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md border border-outline-light bg-light-lavender/50 p-gutter-md">
                <span className="flex items-center gap-gutter-sm font-label text-label-md"><Laptop size={20} className="text-primary-purple" aria-hidden="true" /> {a.security.thisDevice}</span>
                <span className="rounded-full bg-primary-purple px-3 py-1 font-label text-label-sm text-pure-white">{a.security.currentSession}</span>
              </div>
              <button type="button" disabled title={t.soon} className={`${outline} self-start`}>{a.security.logoutOthers}</button>
            </div>
          </Section>

          <Section id="section-notifications" title={a.notifications.title} hint={a.notifications.hint}>
            <ul className="flex flex-col gap-gutter-sm">
              {a.notifications.items.map(([title, text]) => (
                <li key={title} className="flex items-center justify-between gap-gutter-md rounded-md border border-outline-light p-gutter-md">
                  <div>
                    <p className="font-label text-label-md">{title}</p>
                    <p className="font-body text-body-sm text-muted-light">{text}</p>
                  </div>
                  <button type="button" role="switch" aria-checked={false} aria-label={title} disabled title={t.soon} className="relative h-6 w-11 shrink-0 cursor-not-allowed rounded-full bg-light-lavender ring-1 ring-outline-light">
                    <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-pure-white shadow-sm" />
                  </button>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="section-preferences" title={a.preferences.title} hint={a.preferences.hint}>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <Field label={a.preferences.language}>
                <select
                  className={input}
                  value={lang}
                  onChange={(e) => {
                    const next = e.target.value as Locale;
                    persistLocale(next);
                    router.push(switchLocalePath(window.location.pathname, next));
                  }}
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </Field>
              <Field label={a.preferences.dateFormat}><select className={input} disabled><option>JJ/MM/AAAA</option></select></Field>
              <Field label={a.preferences.timezone}><select className={input} disabled><option>Africa/Douala (UTC+01:00)</option></select></Field>
              <Field label={a.preferences.display}><select className={input} disabled><option>{a.preferences.comfortable}</option></select></Field>
            </div>
          </Section>

          <div id="section-gestion" className="flex scroll-mt-28 flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-lg border border-outline-light bg-pure-white p-gutter-lg shadow-sm">
              <div>
                <h2 className="font-headline text-headline-md">{a.manage.session}</h2>
                <p className="font-body text-body-sm text-muted-light">{a.manage.sessionHint}</p>
              </div>
              <div className="rounded-full bg-surface-dark">
                <LogoutButton lang={lang} label={logout.label} pendingLabel={logout.pending} />
              </div>
            </div>
            <div className="flex flex-col gap-gutter-md rounded-lg border border-error/30 bg-pure-white p-gutter-lg shadow-sm">
              <div>
                <span className="font-label text-label-sm text-error">{a.manage.danger}</span>
                <h2 className="font-headline text-headline-md">{a.manage.title}</h2>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                <button type="button" disabled title={t.soon} className="cursor-not-allowed rounded-full border border-error/40 px-gutter-md py-2.5 font-label text-label-md text-error opacity-60">{a.manage.deactivate}</button>
                <button type="button" disabled title={t.soon} className="cursor-not-allowed rounded-full bg-error px-gutter-md py-2.5 font-label text-label-md text-on-error opacity-60">{a.manage.delete}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </OrganizerShell>
  );
}
