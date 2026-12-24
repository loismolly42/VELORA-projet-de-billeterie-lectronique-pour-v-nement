"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EVENT_TYPES } from "@/features/commercial/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { createEvent, createOrganisation, updateEvent } from "../api";
import type { Evenement, Organisation } from "../types";

type Props = {
  t: Dictionary["organizer"];
  organisations: Organisation[];
  onClose: () => void;
  onCreated: () => void;
  /** Présent : le formulaire modifie cet événement au lieu d'en créer un. */
  event?: Evenement;
};

const input =
  "w-full rounded-base border border-outline-light bg-pure-white px-4 py-2.5 font-body text-body-md text-on-surface-light focus:border-vibrant-purple focus:ring-2 focus:ring-bright-violet/25 focus:outline-none";

// Aucune maquette n'a été fournie pour ce formulaire : il reprend le style de la
// fenêtre « Paramètres du compte » et sera ajusté dès que la maquette arrivera.
export function CreateEventDialog({ t, organisations, onClose, onCreated, event }: Props) {
  const f = t.form;
  const types: string[] = event && !(EVENT_TYPES as readonly string[]).includes(event.type_evenement)
    ? [...EVENT_TYPES, event.type_evenement]
    : [...EVENT_TYPES];
  const ref = useRef<HTMLDialogElement>(null);
  // Évite de recréer l'organisation si la création de l'événement échoue ensuite.
  const [created, setCreated] = useState<Organisation | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const known = created ? [...organisations, created] : organisations;

  const schema = useMemo(
    () =>
      z
        .object({
          organisation_id: z.string(),
          organisation_nom: z.string().trim().max(255),
          nom: z.string().trim().min(1, f.required).max(255),
          type_evenement: z.string().min(1, f.required),
          date_debut: z.string().min(1, f.required),
          date_fin: z.string(),
          lieu: z.string().trim().min(1, f.required).max(255),
          adresse: z.string().trim(),
        })
        .superRefine((v, ctx) => {
          if (!v.organisation_id && !v.organisation_nom) {
            ctx.addIssue({ code: "custom", path: ["organisation_nom"], message: f.required });
          }
          if (v.date_fin && v.date_fin < v.date_debut) {
            ctx.addIssue({ code: "custom", path: ["date_fin"], message: f.endBeforeStart });
          }
        }),
    [f],
  );
  type Values = z.infer<typeof schema>;

  const { register, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      organisation_id: String(event?.organisation_id ?? organisations[0]?.id ?? ""),
      organisation_nom: "",
      nom: event?.nom ?? "",
      type_evenement: event?.type_evenement ?? "MARIAGE",
      date_debut: event?.date_debut.slice(0, 16) ?? "",
      date_fin: event?.date_fin?.slice(0, 16) ?? "",
      lieu: event?.lieu ?? "",
      adresse: event?.adresse ?? "",
    },
  });

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  async function onSubmit(values: Values) {
    setServerError(null);
    try {
      if (event) {
        await updateEvent(event.id, {
          nom: values.nom,
          type_evenement: values.type_evenement,
          date_debut: values.date_debut,
          date_fin: values.date_fin || null,
          lieu: values.lieu,
          adresse: values.adresse || null,
        });
        onCreated();
        return;
      }
      let organisationId = Number(values.organisation_id);
      if (!organisationId) {
        const organisation = await createOrganisation(values.organisation_nom);
        setCreated(organisation);
        setValue("organisation_id", String(organisation.id));
        organisationId = organisation.id;
      }
      await createEvent({
        organisation_id: organisationId,
        nom: values.nom,
        type_evenement: values.type_evenement,
        date_debut: values.date_debut,
        date_fin: values.date_fin || undefined,
        lieu: values.lieu,
        adresse: values.adresse || undefined,
      });
      onCreated();
    } catch (error) {
      const { fieldErrors, message } = parseApiError(error);
      for (const [field, messages] of Object.entries(fieldErrors)) {
        if (field in values) setError(field as keyof Values, { message: messages[0] });
      }
      setServerError(Object.keys(fieldErrors).length ? message : f.genericError);
    }
  }

  const field = (name: keyof Values, label: string, control: React.ReactNode, full = false) => (
    <div className={`flex flex-col gap-gutter-xs ${full ? "sm:col-span-2" : ""}`}>
      <label htmlFor={`event-${name}`} className="font-label text-label-md">{label}</label>
      {control}
      {errors[name] && <p role="alert" className="font-label text-label-sm text-error">{errors[name]?.message}</p>}
    </div>
  );
  const props = (name: keyof Values) => ({
    id: `event-${name}`,
    className: input,
    "aria-invalid": errors[name] ? true : undefined,
    ...register(name),
  });

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="create-event-title"
      className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-outline-light bg-pure-white p-gutter-lg text-on-surface-light shadow-2xl backdrop:bg-very-dark-purple/80 sm:p-gutter-xl"
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md border-b border-outline-light pb-gutter-md">
          <h2 id="create-event-title" className="font-headline text-headline-md">{event ? f.editTitle : f.title}</h2>
          <button type="button" onClick={onClose} aria-label={f.close} className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-outline-light text-muted-light hover:text-primary-purple">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {serverError && (
          <p role="alert" className="flex items-start gap-gutter-sm rounded-base border border-error/40 bg-error/10 px-gutter-md py-3 font-body text-body-sm text-error">
            <CircleAlert size={18} className="shrink-0" aria-hidden="true" /> {serverError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          {!event && (known.length === 0
            ? field("organisation_nom", f.organisationName, <input {...props("organisation_nom")} />, true)
            : field("organisation_id", f.organisation, (
                <select {...props("organisation_id")}>
                  {known.map((o) => <option key={o.id} value={o.id}>{o.nom}</option>)}
                </select>
              ), true))}
          {field("nom", f.name, <input {...props("nom")} />, true)}
          {field("type_evenement", f.type, (
            <select {...props("type_evenement")}>
              {types.map((code) => <option key={code} value={code}>{t.types[code as keyof typeof t.types] ?? code}</option>)}
            </select>
          ), true)}
          {field("date_debut", f.start, <input type="datetime-local" {...props("date_debut")} />)}
          {field("date_fin", f.end, <input type="datetime-local" {...props("date_fin")} />)}
          {field("lieu", f.venue, <input {...props("lieu")} />, true)}
          {field("adresse", f.address, <input {...props("adresse")} />, true)}
        </div>

        <footer className="flex justify-end gap-gutter-sm border-t border-outline-light pt-gutter-sm">
          <button type="button" onClick={onClose} className="cursor-pointer rounded-full border border-outline-light px-gutter-md py-2.5 font-label text-label-md text-muted-light">
            {f.cancel}
          </button>
          <button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-2.5 font-label text-label-md text-on-primary disabled:cursor-not-allowed disabled:opacity-75">
            {isSubmitting ? (event ? f.saving : f.submitting) : event ? f.save : f.submit}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
