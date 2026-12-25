"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EventShell } from "@/components/organizer/event-shell";
import { gradientButton } from "@/components/organizer/shell-frame";
import { EVENT_TYPES } from "@/features/commercial/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { updateEvent } from "../api";
import { useEventData } from "../use-event-data";
import { card, input, LoadState, Modal, Notice, outlineButton } from "./ui";

type Props = { id: string; lang: Locale; t: Dictionary["organizer"]; userName: string };

const FORM_ID = "event-settings";
const heading = "border-b border-outline-light pb-gutter-sm font-headline text-headline-md";

// Paramètres d'un événement (maquette « VeloraEventSettings »).
export function EventSettings({ id, lang, t, userName }: Props) {
  const s = t.screens.settings;
  const c = t.screens.common;
  const state = useEventData(id, lang);
  const event = state.data?.event;
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [closing, setClosing] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);

  const schema = useMemo(
    () =>
      z
        .object({
          nom: z.string().trim().min(1, s.required).max(255),
          type_evenement: z.string().min(1, s.required),
          date: z.string().min(1, s.required),
          heure: z.string().min(1, s.required),
          date_fin: z.string(),
          lieu: z.string().trim().min(1, s.required).max(255),
          adresse: z.string().trim(),
        })
        .superRefine((v, ctx) => {
          if (v.date_fin && v.date_fin < `${v.date}T${v.heure}`) {
            ctx.addIssue({ code: "custom", path: ["date_fin"], message: s.endBeforeStart });
          }
        }),
    [s],
  );
  type Values = z.infer<typeof schema>;

  const values = useMemo<Values | undefined>(
    () =>
      event && {
        nom: event.nom,
        type_evenement: event.type_evenement,
        date: event.date_debut.slice(0, 10),
        heure: event.date_debut.slice(11, 16),
        date_fin: event.date_fin?.slice(0, 16) ?? "",
        lieu: event.lieu,
        adresse: event.adresse ?? "",
      },
    [event],
  );

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    values,
  });

  const types: string[] = event && !(EVENT_TYPES as readonly string[]).includes(event.type_evenement)
    ? [...EVENT_TYPES, event.type_evenement]
    : [...EVENT_TYPES];
  const closed = event?.statut === "TERMINEE";

  const show = (next: { text: string; error?: boolean }) => {
    setNotice(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  async function save(v: Values) {
    if (!event) return;
    setNotice(null);
    try {
      await updateEvent(event.id, {
        nom: v.nom,
        type_evenement: v.type_evenement,
        date_debut: `${v.date}T${v.heure}`,
        date_fin: v.date_fin || null,
        lieu: v.lieu,
        adresse: v.adresse || null,
      });
      await state.reload();
      show({ text: s.saved });
    } catch (error) {
      const { fieldErrors } = parseApiError(error);
      for (const [field, messages] of Object.entries(fieldErrors)) {
        const name = field === "date_debut" ? "date" : field;
        if (values && name in values) setError(name as keyof Values, { message: messages[0] });
      }
      show({ text: c.error, error: true });
    }
  }

  async function setStatus(statut: "TERMINEE" | "BROUILLON") {
    if (!event) return;
    setChangingStatus(true);
    try {
      await updateEvent(event.id, { statut });
      await state.reload();
      show({ text: statut === "TERMINEE" ? s.closedDone : s.reopenedDone });
    } catch {
      show({ text: c.error, error: true });
    } finally {
      setChangingStatus(false);
      setClosing(false);
    }
  }

  const field = (name: keyof Values, label: string, control: ReactNode, className = "") => (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={`set-${name}`} className="font-label text-label-md">{label}</label>
      {control}
      {errors[name] && <p role="alert" className="font-label text-label-sm text-error">{errors[name]?.message}</p>}
    </div>
  );
  const props = (name: keyof Values) => ({
    id: `set-${name}`,
    className: input,
    "aria-invalid": errors[name] ? true : undefined,
    ...register(name),
  });

  // Ces règles ne sont pas enregistrées par le serveur : on affiche son comportement réel.
  const preference = (title: string, hint: string, on: boolean, status: string) => (
    <label className="flex items-center justify-between gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/35 p-3.5">
      <span>
        <span className="block font-title text-title-md">{title}</span>
        <span className="font-body text-body-sm text-muted-light">{hint}</span>
        <span className="mt-1 block font-label text-label-sm text-vibrant-purple">{status}</span>
      </span>
      <input type="checkbox" checked={on} disabled readOnly className="h-5 w-5 shrink-0 accent-vibrant-purple" />
    </label>
  );

  const actions = (
    <button type="submit" form={FORM_ID} disabled={!event || isSubmitting} className={`${gradientButton} cursor-pointer disabled:cursor-not-allowed disabled:opacity-60`}>
      <Save size={18} aria-hidden="true" /> {isSubmitting ? c.saving : s.save}
    </button>
  );

  return (
    <EventShell lang={lang} t={t} userName={userName} eventId={id} eventName={event?.nom} active="settings" title={s.title} subtitle={s.subtitle} actions={actions}>
      {notice && <Notice message={notice.text} error={notice.error} closeLabel={c.close} onClose={() => setNotice(null)} />}
      <LoadState state={state} t={t} />
      {event && (
        <>
          <form id={FORM_ID} noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-gutter-lg">
            <section className={card}>
              <h2 className={heading}>{s.general}</h2>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                {field("nom", s.name, <input {...props("nom")} />)}
                {field("type_evenement", s.type, (
                  <select {...props("type_evenement")}>
                    {types.map((code) => <option key={code} value={code}>{t.types[code as keyof typeof t.types] ?? code}</option>)}
                  </select>
                ))}
              </div>
            </section>

            <section className={card}>
              <h2 className={heading}>{s.where}</h2>
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-6">
                {field("date", s.date, <input type="date" {...props("date")} />, "sm:col-span-2")}
                {field("heure", s.time, <input type="time" {...props("heure")} />, "sm:col-span-2")}
                {field("date_fin", s.end, <input type="datetime-local" {...props("date_fin")} />, "sm:col-span-2")}
                {field("lieu", s.venue, <input {...props("lieu")} />, "sm:col-span-3")}
                {field("adresse", s.address, <input {...props("adresse")} />, "sm:col-span-3")}
              </div>
            </section>
          </form>

          <section className={card}>
            <h2 className={heading}>{s.preferences}</h2>
            <div className="flex flex-col gap-gutter-sm">
              {preference(s.block, s.blockHint, true, s.always)}
              {preference(s.progressive, s.progressiveHint, true, s.always)}
              {preference(s.rsvp, s.rsvpHint, false, t.soon)}
            </div>
          </section>

          <section className={`${card} flex-row! flex-wrap items-center justify-between`}>
            <div>
              <h2 className="font-headline text-headline-md">{s.closure}</h2>
              <p className="font-body text-body-sm text-muted-light">{closed ? s.closed : s.closureHint}</p>
            </div>
            {closed ? (
              <button type="button" disabled={changingStatus} onClick={() => void setStatus("BROUILLON")} className={outlineButton}>{s.reopen}</button>
            ) : (
              <button type="button" onClick={() => setClosing(true)} className="cursor-pointer rounded-full border border-error/40 px-gutter-md py-2.5 font-label text-label-md text-error hover:bg-error/10">{s.close}</button>
            )}
          </section>
        </>
      )}

      {closing && (
        <Modal title={s.closeTitle} closeLabel={c.close} onClose={() => setClosing(false)}>
          <p className="font-body text-body-md">{s.closeText}</p>
          <div className="flex justify-end gap-gutter-sm">
            <button type="button" onClick={() => setClosing(false)} className="cursor-pointer rounded-full border border-outline-light px-gutter-md py-2.5 font-label text-label-md">{c.cancel}</button>
            <button type="button" disabled={changingStatus} onClick={() => void setStatus("TERMINEE")} className="cursor-pointer rounded-full bg-error px-gutter-lg py-2.5 font-label text-label-md text-on-error disabled:opacity-60">{s.confirmClose}</button>
          </div>
        </Modal>
      )}
    </EventShell>
  );
}
