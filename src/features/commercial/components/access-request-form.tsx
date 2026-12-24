"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  Cake,
  CircleAlert,
  ClipboardCheck,
  Gem,
  Heart,
  Info,
  Martini,
  PartyPopper,
  Send,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { submitAccessRequest } from "../api";
import { storeResult } from "../result";
import {
  createAccessRequestSchema,
  getDefaultValues,
  type AccessRequestValues,
} from "../schemas";
import {
  BUDGET_CODES,
  EVENT_DURATIONS,
  EVENT_TYPES,
  REFERRAL_SOURCES,
  SERVICE_CODES,
  type EventType,
} from "../types";
import { choiceInputClass, Field, FormSection, inputClass } from "./form-fields";

const eventTypeIcons: Record<EventType, LucideIcon> = {
  MARIAGE: Heart,
  ANNIVERSAIRE: Cake,
  SOIREE_PRIVEE: Martini,
  FIANCAILLES: Gem,
  EVENEMENT_FAMILIAL: Users,
  GALA_RECEPTION: Award,
  AUTRE: PartyPopper,
};

// Champs renvoyés par l'API (snake_case) → champs du formulaire.
const serverFieldMap: Record<string, FieldPath<AccessRequestValues>> = {
  prenom: "firstName",
  nom: "lastName",
  email: "email",
  whatsapp: "whatsapp",
  ville_pays_residence: "personalLocation",
  nom_evenement: "eventName",
  date_evenement: "eventDate",
  date_fin_evenement: "eventEndDate",
  pays_evenement: "eventCountry",
  ville_evenement: "eventCity",
  lieu_reception: "venue",
  nombre_invites: "guestCount",
  nombre_agents: "agentsCount",
};

type Banner = { title?: string; text: string };

export function AccessRequestForm({ lang, t }: { lang: Locale; t: Dictionary["accessRequest"] }) {
  const router = useRouter();
  const [banner, setBanner] = useState<Banner | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);
  const schema = useMemo(() => createAccessRequestSchema(t.fieldErrors), [t.fieldErrors]);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<AccessRequestValues>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(),
    reValidateMode: "onChange",
  });

  const values = useWatch({ control }) as AccessRequestValues;
  const services = values.services ?? [];
  const msg = (name: FieldPath<AccessRequestValues>) => {
    const entry = (errors as Record<string, { message?: string } | undefined>)[name];
    return entry?.message;
  };
  const bad = (name: FieldPath<AccessRequestValues>) => msg(name) !== undefined;
  const aria = (name: FieldPath<AccessRequestValues>) =>
    bad(name) ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};

  useEffect(() => {
    if (banner) bannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [banner]);

  const formatDate = (iso: string) =>
    iso ? new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(new Date(`${iso}T00:00:00`)) : "";

  async function onValid(data: AccessRequestValues) {
    setBanner(null);
    setSubmitting(true);
    try {
      const result = await submitAccessRequest(data, lang);
      storeResult(result);
      router.push(withLocale(lang, routes.accessRequestConfirmation));
    } catch (error) {
      const { status, fieldErrors } = parseApiError(error);
      setSubmitting(false);

      if (status === 422) {
        for (const serverField of Object.keys(fieldErrors)) {
          const field = serverFieldMap[serverField];
          if (field) setError(field, { message: t.fieldErrors[fieldMessageKey(field)] });
        }
        setBanner({ title: t.banner.title, text: t.banner.text });
      } else if (status === 429) {
        setBanner({ text: t.errors.tooManyRequests });
      } else if (status === 404 || status === 405 || status === 502 || status === null) {
        setBanner({ text: t.errors.unavailable });
      } else {
        setBanner({ text: t.errors.generic });
      }
    }
  }

  function onInvalid() {
    setBanner({ title: t.banner.title, text: t.banner.text });
  }

  const summaryChips = [
    ...services.map((code) => t.services.items[code]),
    ...(values.requestAdvice ? [t.summary.adviceChip] : []),
  ];

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onValid, onInvalid)}
      className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12"
    >
      <div className="flex flex-col gap-gutter-xl lg:col-span-8">
        {banner && (
          <div
            ref={bannerRef}
            role="alert"
            className="flex items-start gap-gutter-sm rounded-xl border border-error/40 bg-error/10 p-gutter-md text-error"
          >
            <CircleAlert size={20} className="shrink-0" aria-hidden="true" />
            <div>
              {banner.title && <p className="font-title text-title-md">{banner.title}</p>}
              <p className="font-body text-body-sm">{banner.text}</p>
            </div>
          </div>
        )}

        {/* 1. INFORMATIONS PERSONNELLES */}
        <FormSection number={1} id="sec-personal-title" title={t.personal.title} description={t.personal.description}>
          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <Field label={t.personal.firstName} htmlFor="firstName" error={msg("firstName")}>
              <input id="firstName" type="text" autoComplete="given-name" placeholder={t.personal.firstNamePlaceholder} className={inputClass(bad("firstName"))} {...aria("firstName")} {...register("firstName")} />
            </Field>
            <Field label={t.personal.lastName} htmlFor="lastName" error={msg("lastName")}>
              <input id="lastName" type="text" autoComplete="family-name" placeholder={t.personal.lastNamePlaceholder} className={inputClass(bad("lastName"))} {...aria("lastName")} {...register("lastName")} />
            </Field>
            <Field label={t.personal.email} htmlFor="email" error={msg("email")}>
              <input id="email" type="email" autoComplete="email" placeholder={t.personal.emailPlaceholder} className={inputClass(bad("email"))} {...aria("email")} {...register("email")} />
            </Field>
            <Field label={t.personal.whatsapp} htmlFor="whatsapp" error={msg("whatsapp")}>
              <input id="whatsapp" type="tel" autoComplete="tel" placeholder={t.personal.whatsappPlaceholder} className={inputClass(bad("whatsapp"))} {...aria("whatsapp")} {...register("whatsapp")} />
            </Field>
            <Field label={t.personal.location} htmlFor="personalLocation" error={msg("personalLocation")}>
              <input id="personalLocation" type="text" autoComplete="address-level2" placeholder={t.personal.locationPlaceholder} className={inputClass(bad("personalLocation"))} {...aria("personalLocation")} {...register("personalLocation")} />
            </Field>
            <Field label={t.personal.referral} htmlFor="referralSource">
              <select id="referralSource" className={inputClass(false)} {...register("referralSource")}>
                <option value="">{t.personal.referralPlaceholder}</option>
                {REFERRAL_SOURCES.map((code) => (
                  <option key={code} value={code}>{t.personal.referralOptions[code]}</option>
                ))}
              </select>
            </Field>
          </div>
          {values.referralSource === "AUTRE" && (
            <Field label={t.personal.referralOther} htmlFor="referralOther">
              <input id="referralOther" type="text" placeholder={t.personal.referralOtherPlaceholder} className={inputClass(false)} {...register("referralOther")} />
            </Field>
          )}
        </FormSection>

        {/* 2. ÉVÉNEMENT */}
        <FormSection number={2} id="sec-event-title" title={t.event.title} description={t.event.description}>
          <Field label={t.event.name} htmlFor="eventName" error={msg("eventName")}>
            <input id="eventName" type="text" placeholder={t.event.namePlaceholder} className={inputClass(bad("eventName"))} {...aria("eventName")} {...register("eventName")} />
          </Field>

          <div className="flex flex-col gap-2">
            <span id="event-type-label" className="font-label text-label-md text-on-surface-light">{t.event.type}</span>
            <div role="radiogroup" aria-labelledby="event-type-label" className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 lg:grid-cols-4">
              {EVENT_TYPES.map((code) => {
                const Icon = eventTypeIcons[code];
                const active = values.eventType === code;
                return (
                  <button
                    key={code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setValue("eventType", code, { shouldDirty: true })}
                    className={`flex cursor-pointer flex-col gap-2 rounded-lg p-3.5 text-left transition-all ${
                      active
                        ? "border-2 border-vibrant-purple bg-surface-lavender/60"
                        : "border border-outline-light bg-pure-white hover:bg-light-lavender/40"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-base ${
                        active ? "bg-vibrant-purple text-pure-white" : "bg-surface-lavender text-vibrant-purple"
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="font-title text-title-md text-on-surface-light">{t.event.types[code]}</span>
                  </button>
                );
              })}
            </div>
            {values.eventType === "AUTRE" && (
              <div className="mt-2">
                <label htmlFor="eventTypeOther" className="mb-1 block font-label text-label-sm text-on-surface-light">
                  {t.event.typeOther}
                </label>
                <input id="eventTypeOther" type="text" placeholder={t.event.typeOtherPlaceholder} className={inputClass(false, "py-2.5")} {...register("eventTypeOther")} />
              </div>
            )}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 font-label text-label-md text-on-surface-light">{t.event.duration}</legend>
            <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
              {EVENT_DURATIONS.map((code) => (
                <label
                  key={code}
                  className="flex cursor-pointer items-center gap-gutter-sm rounded-lg border border-outline-light bg-pure-white px-4 py-3 has-checked:border-2 has-checked:border-vibrant-purple has-checked:bg-surface-lavender/50"
                >
                  <input type="radio" value={code} className={choiceInputClass} {...register("eventDuration")} />
                  <span className="font-title text-title-md text-on-surface-light">{t.event.durations[code]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <Field label={t.event.date} htmlFor="eventDate" error={msg("eventDate")}>
              <input id="eventDate" type="date" className={inputClass(bad("eventDate"))} {...aria("eventDate")} {...register("eventDate")} />
            </Field>
            {values.eventDuration === "PLUSIEURS_JOURS" && (
              <Field label={t.event.endDate} htmlFor="eventEndDate" error={msg("eventEndDate")}>
                <input id="eventEndDate" type="date" min={values.eventDate || undefined} className={inputClass(bad("eventEndDate"))} {...aria("eventEndDate")} {...register("eventEndDate")} />
              </Field>
            )}
            <div className="grid grid-cols-2 gap-gutter-sm">
              <Field label={t.event.startTime} htmlFor="startTime">
                <input id="startTime" type="time" className={inputClass(false, "px-3.5")} {...register("startTime")} />
              </Field>
              <Field label={t.event.endTime} htmlFor="endTime">
                <input id="endTime" type="time" className={inputClass(false, "px-3.5")} {...register("endTime")} />
              </Field>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <Field label={t.event.country} htmlFor="eventCountry" error={msg("eventCountry")}>
              <input id="eventCountry" type="text" placeholder={t.event.countryPlaceholder} className={inputClass(bad("eventCountry"))} {...aria("eventCountry")} {...register("eventCountry")} />
            </Field>
            <Field label={t.event.city} htmlFor="eventCity" error={msg("eventCity")}>
              <input id="eventCity" type="text" placeholder={t.event.cityPlaceholder} className={inputClass(bad("eventCity"))} {...aria("eventCity")} {...register("eventCity")} />
            </Field>
            <Field label={t.event.venue} htmlFor="venue" error={msg("venue")}>
              <input id="venue" type="text" placeholder={t.event.venuePlaceholder} className={inputClass(bad("venue"))} {...aria("venue")} {...register("venue")} />
            </Field>
            <Field label={t.event.guestCount} htmlFor="guestCount" error={msg("guestCount")}>
              <input id="guestCount" type="number" min={10} inputMode="numeric" placeholder={t.event.guestCountPlaceholder} className={inputClass(bad("guestCount"))} {...aria("guestCount")} {...register("guestCount")} />
            </Field>
          </div>
        </FormSection>

        {/* 3. SERVICES */}
        <FormSection number={3} id="sec-services-title" title={t.services.title} description={t.services.description}>
          <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CODES.map((code) => (
              <label
                key={code}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-outline-light bg-pure-white p-3.5 transition-all hover:bg-light-lavender/40 has-checked:border-2 has-checked:border-vibrant-purple has-checked:bg-surface-lavender/50"
              >
                <input type="checkbox" value={code} className={`mt-0.5 ${choiceInputClass}`} {...register("services")} />
                <span className="font-title text-title-md text-on-surface-light">{t.services.items[code]}</span>
              </label>
            ))}
          </div>

          {services.includes("AGENTS_CONTROLE") && (
            <div className="flex flex-col justify-between gap-gutter-md rounded-lg border border-outline-light bg-light-lavender/50 p-gutter-md sm:flex-row sm:items-center">
              <div>
                <label htmlFor="agentsCount" className="font-title text-title-md text-on-surface-light">{t.services.agentsCount}</label>
                <p className="font-body text-body-sm text-muted-light">{t.services.agentsHint}</p>
                {msg("agentsCount") && <p id="agentsCount-error" className="font-label text-label-sm text-error">{msg("agentsCount")}</p>}
              </div>
              <input id="agentsCount" type="number" min={1} max={50} inputMode="numeric" placeholder={t.services.agentsPlaceholder} className={inputClass(bad("agentsCount"), "py-2.5 sm:w-32")} {...aria("agentsCount")} {...register("agentsCount")} />
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-gutter-sm rounded-lg border border-bright-violet/40 bg-surface-lavender/60 p-gutter-md">
            <input type="checkbox" className={choiceInputClass} {...register("requestAdvice")} />
            <div>
              <span className="block font-title text-title-md text-primary-purple">{t.services.adviceTitle}</span>
              <span className="block font-body text-body-sm text-on-surface-lavender">{t.services.adviceText}</span>
            </div>
          </label>
        </FormSection>

        {/* 4. INFORMATIONS COMPLÉMENTAIRES */}
        <FormSection number={4} id="sec-extra-title" title={t.extra.title} description={t.extra.description}>
          <div className="grid grid-cols-1 gap-gutter-md">
            <Field label={t.extra.budget} htmlFor="budget">
              <select id="budget" className={inputClass(false)} {...register("budget")}>
                {BUDGET_CODES.map((code) => (
                  <option key={code} value={code}>{t.extra.budgetOptions[code]}</option>
                ))}
              </select>
            </Field>
            <Field label={t.extra.specialNeeds} htmlFor="specialNeeds">
              <textarea id="specialNeeds" rows={2} placeholder={t.extra.specialNeedsPlaceholder} className={inputClass(false)} {...register("specialNeeds")} />
            </Field>
            <Field label={t.extra.comments} htmlFor="comments">
              <textarea id="comments" rows={3} placeholder={t.extra.commentsPlaceholder} className={inputClass(false)} {...register("comments")} />
            </Field>
          </div>
        </FormSection>
      </div>

      {/* RÉCAPITULATIF EN DIRECT */}
      <aside className="flex flex-col gap-gutter-md lg:sticky lg:top-28 lg:col-span-4">
        <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-dark bg-surface-dark p-gutter-lg text-pure-white shadow-2xl">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-dark pb-gutter-md">
            <div>
              <span className="font-label text-label-sm text-lavender">{t.summary.eyebrow}</span>
              <h2 className="font-display text-headline-md text-pure-white">{t.summary.title}</h2>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-base border border-outline-dark bg-surface-card-dark text-bright-violet">
              <ClipboardCheck size={18} aria-hidden="true" />
            </span>
          </div>

          <dl className="flex flex-col gap-3 text-body-sm">
            {[
              [t.summary.client, `${values.firstName ?? ""} ${values.lastName ?? ""}`.trim() || t.summary.toComplete],
              [t.summary.event, values.eventName?.trim() || t.summary.toComplete],
              [t.summary.typeDuration, `${t.event.types[values.eventType]} • ${t.event.durations[values.eventDuration]}`],
              [t.summary.dateVenue, [formatDate(values.eventDate), values.eventCity?.trim()].filter(Boolean).join(" • ") || t.summary.toSpecify],
              [t.summary.guests, values.guestCount?.trim() ? `${values.guestCount.trim()} ${t.summary.guestsUnit}` : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-2">
                <dt className="text-lavender">{label}</dt>
                <dd className="text-right font-title text-pure-white">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-2 border-t border-outline-dark pt-gutter-sm">
            <span className="font-label text-label-sm text-lavender">{t.summary.services}</span>
            <div className="flex flex-wrap gap-1.5">
              {summaryChips.length === 0 ? (
                <span className="font-body text-body-sm text-lavender">{t.summary.noServices}</span>
              ) : (
                summaryChips.map((chip) => (
                  <span key={chip} className="rounded-full border border-outline-dark bg-surface-card-dark px-2.5 py-1 font-label text-label-sm text-pure-white">
                    {chip}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-outline-dark bg-surface-card-dark p-3.5">
            <Info size={18} className="mt-0.5 shrink-0 text-lavender" aria-hidden="true" />
            <p className="font-body text-body-sm text-lavender">{t.summary.notice}</p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-3.5 font-label text-label-lg text-pure-white shadow-lg transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-bright-violet focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75"
          >
            {submitting && (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-pure-white/30 border-t-pure-white" aria-hidden="true" />
            )}
            <span>{submitting ? t.summary.submitting : t.summary.submit}</span>
            {!submitting && <Send size={18} aria-hidden="true" />}
          </button>
        </div>
      </aside>
    </form>
  );
}

// Clé du message d'erreur du dictionnaire pour un champ du formulaire.
function fieldMessageKey(field: FieldPath<AccessRequestValues>): keyof Dictionary["accessRequest"]["fieldErrors"] {
  const map: Partial<Record<FieldPath<AccessRequestValues>, keyof Dictionary["accessRequest"]["fieldErrors"]>> = {
    firstName: "firstName",
    lastName: "lastName",
    email: "email",
    whatsapp: "whatsapp",
    personalLocation: "location",
    eventName: "eventName",
    eventDate: "eventDate",
    eventEndDate: "eventEndDate",
    eventCountry: "country",
    eventCity: "city",
    venue: "venue",
    guestCount: "guestCount",
    agentsCount: "agentsCount",
  };
  return map[field] ?? "eventName";
}
