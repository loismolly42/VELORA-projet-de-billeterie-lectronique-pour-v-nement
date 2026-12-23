"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  BadgeCheck,
  CircleAlert,
  CloudCheck,
  MailPlus,
  MessageCircle,
  Palette,
  Printer,
  ScanQrCode,
  Send,
  UploadCloud,
  UserCheck,
  Watch,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { submitAccessRequest } from "../api";
import { clearDraft, loadDraft, saveDraft, storeResult } from "../draft";
import {
  accessRequestSchema,
  getDefaultValues,
  STEP_FIELDS,
  type AccessRequestValues,
} from "../schemas";
import {
  ACCESS_REQUEST_FILE_MAX_BYTES,
  ACCESS_REQUEST_FILE_TYPES,
  CLIENT_PROFILES,
  EVENT_TYPES,
  INVITATION_TYPES,
  SERVICE_CODES,
  type ServiceCode,
} from "../types";
import { ChoiceCard, choiceInputClass, Field, inputClass, StepHeader } from "./form-fields";

const TOTAL_STEPS = 6;

const serviceIcons: Record<ServiceCode, typeof MailPlus> = {
  INVITATIONS_NUMERIQUES: MailPlus,
  PERSONNALISATION_GRAPHIQUE: Palette,
  DISTRIBUTION_WHATSAPP: MessageCircle,
  DISTRIBUTION_EMAIL: AtSign,
  GESTION_RSVP: UserCheck,
  CONTROLE_ACCES_QR: ScanQrCode,
  AGENTS_CONTROLE: BadgeCheck,
  BRACELETS: Watch,
  IMPRESSION_PHYSIQUE: Printer,
};

type Props = {
  lang: Locale;
  t: Dictionary["accessRequest"];
  language: Dictionary["language"];
};

export function AccessRequestFlow({ lang, t, language }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [banner, setBanner] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    reset,
    getValues,
    formState: { errors },
  } = useForm<AccessRequestValues>({
    resolver: zodResolver(accessRequestSchema),
    defaultValues: getDefaultValues(t.client.defaultCountry),
    reValidateMode: "onChange",
  });

  const values = useWatch({ control }) as AccessRequestValues;
  const invalid = (name: keyof AccessRequestValues) => errors[name] !== undefined;
  const stepLabel = t.stepCounter.replace("{step}", String(step)).replace("{total}", String(TOTAL_STEPS));

  // Reprise du brouillon enregistré sur cet appareil.
  useEffect(() => {
    const draft = loadDraft();
    if (draft) reset({ ...getDefaultValues(t.client.defaultCountry), ...draft, consent: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sauvegarde automatique (500 ms après la dernière modification).
  useEffect(() => {
    const timer = setTimeout(() => {
      saveDraft(getValues());
      setSaved(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [values, getValues]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  async function validateCurrentStep(): Promise<boolean> {
    const ok = await trigger(STEP_FIELDS[step - 1]);
    setBanner(ok ? null : t.errors.validation);
    return ok;
  }

  async function goNext() {
    if (await validateCurrentStep()) setStep((current) => Math.min(current + 1, TOTAL_STEPS));
  }

  async function goToStep(target: number) {
    if (target === step) return;
    if (target < step || (await validateCurrentStep())) {
      setBanner(null);
      setStep(target);
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFileError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!ACCESS_REQUEST_FILE_TYPES.includes(selected.type)) {
      setFileError(t.errors.fileType);
      event.target.value = "";
      setFile(null);
    } else if (selected.size > ACCESS_REQUEST_FILE_MAX_BYTES) {
      setFileError(t.errors.fileSize);
      event.target.value = "";
      setFile(null);
    } else {
      setFile(selected);
    }
  }

  // Envoi : si une étape précédente est invalide, on y retourne.
  function onInvalid(formErrors: FieldErrors<AccessRequestValues>) {
    const keys = Object.keys(formErrors);
    const firstInvalidStep = STEP_FIELDS.findIndex((fields) =>
      fields.some((field) => keys.includes(field)),
    );
    if (firstInvalidStep === TOTAL_STEPS - 1 || firstInvalidStep === -1) {
      setStep(TOTAL_STEPS);
      setBanner(t.errors.consent);
    } else {
      setStep(firstInvalidStep + 1);
      setBanner(t.errors.validation);
    }
  }

  async function onValid(data: AccessRequestValues) {
    setBanner(null);
    setSubmitting(true);
    try {
      const result = await submitAccessRequest(data, file);
      clearDraft();
      storeResult(result);
      router.push(withLocale(lang, routes.accessRequestConfirmation));
    } catch (error) {
      const { status } = parseApiError(error);
      setBanner(
        status === 404 || status === 405
          ? t.errors.unavailable
          : status === 429
            ? t.errors.tooManyRequests
            : t.errors.generic,
      );
      setSubmitting(false);
    }
  }

  const stepButtonClass = (active: boolean) =>
    `flex cursor-pointer items-center gap-gutter-xs rounded-base border px-3 py-2 text-left ${
      active
        ? "border-bright-violet bg-primary-purple/40 text-pure-white"
        : "border-outline-dark bg-surface-card-dark text-lavender"
    }`;

  const formatDate = (iso: string) =>
    iso ? new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(new Date(`${iso}T00:00:00`)) : "";
  const summaryValue = (value: string, fallback = t.summary.labels.notProvided) =>
    value.trim() ? value.trim() : fallback;

  const l = t.summary.labels;
  const selectedServices = values.services ?? [];
  const nameOfProfile = t.client.profiles[values.clientProfile]?.title ?? "";

  return (
    <div className="flex min-h-screen flex-col bg-light-lavender text-on-surface-light">
      <header className="sticky top-0 z-30 border-b border-outline-dark bg-surface-dark text-pure-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md px-gutter-md py-gutter-md sm:px-gutter-lg">
          <Logo lang={lang} size="large" />
          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <span
              role="status"
              className="hidden items-center gap-gutter-xs rounded-full border border-outline-dark bg-surface-card-dark px-3 py-1.5 text-lavender sm:inline-flex"
            >
              <CloudCheck size={18} className="text-bright-violet" aria-hidden="true" />
              <span className="font-label text-label-sm">
                {saved ? t.header.saved : t.header.autosave}
              </span>
            </span>
            <LanguageSwitcher lang={lang} t={language} />
            <Link
              href={withLocale(lang, routes.login)}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-dark bg-surface-card-dark px-3 py-2 text-lavender transition-colors hover:text-pure-white"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span className="font-label text-label-md">{t.header.portal}</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-outline-dark bg-linear-to-b from-very-dark-purple to-deep-aubergine px-gutter-md py-gutter-lg text-pure-white sm:px-gutter-lg sm:py-gutter-xl">
        <div className="mx-auto flex max-w-5xl flex-col gap-gutter-lg">
          <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-lavender">{t.hero.eyebrow}</span>
              <h1 className="font-display text-headline-lg-mobile text-balance text-pure-white lg:text-display-lg">
                {t.hero.title}
              </h1>
            </div>
            <div className="inline-flex shrink-0 items-center gap-gutter-xs self-start rounded-full border border-outline-dark bg-surface-card-dark px-gutter-md py-2 sm:self-auto">
              <span className="font-label text-label-md text-lavender">{stepLabel}</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div className="h-2 w-full overflow-hidden rounded-full border border-outline-dark bg-surface-card-dark">
              <div
                className="h-full rounded-full bg-linear-to-r from-bright-violet to-vibrant-purple transition-all duration-280"
                style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
              />
            </div>
            <nav
              aria-label={t.stepsLabel}
              className="grid grid-cols-3 gap-gutter-xs sm:grid-cols-6 sm:gap-gutter-sm"
            >
              {t.stepNames.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  aria-current={step === index + 1 ? "step" : undefined}
                  onClick={() => goToStep(index + 1)}
                  className={stepButtonClass(step === index + 1)}
                >
                  <span className={`font-mono text-mono-sm ${step === index + 1 ? "text-lavender" : ""}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate font-label text-label-sm">{name}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 px-gutter-md py-gutter-xl sm:px-gutter-lg">
        <form
          noValidate
          onSubmit={handleSubmit(onValid, onInvalid)}
          className="flex flex-col gap-gutter-xl rounded-lg border border-outline-light bg-pure-white p-gutter-lg shadow-xl sm:p-gutter-xl"
        >
          {banner && (
            <div
              role="alert"
              className="flex items-start gap-gutter-sm rounded-base border border-error/30 bg-error/5 p-gutter-md text-error"
            >
              <CircleAlert size={18} className="shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm">{banner}</p>
            </div>
          )}

          {/* ÉTAPE 1 — CLIENT */}
          {step === 1 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.client.title} description={t.client.description} />
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <Field label={t.client.fullName} htmlFor="client-name">
                  <input id="client-name" type="text" autoComplete="name" placeholder={t.client.fullNamePlaceholder} aria-invalid={invalid("clientName") || undefined} className={inputClass(invalid("clientName"))} {...register("clientName")} />
                </Field>
                <Field label={t.client.email} htmlFor="client-email">
                  <input id="client-email" type="email" autoComplete="email" placeholder={t.client.emailPlaceholder} aria-invalid={invalid("clientEmail") || undefined} className={inputClass(invalid("clientEmail"))} {...register("clientEmail")} />
                </Field>
                <Field label={t.client.phone} htmlFor="client-phone">
                  <input id="client-phone" type="tel" autoComplete="tel" placeholder={t.client.phonePlaceholder} aria-invalid={invalid("clientPhone") || undefined} className={inputClass(invalid("clientPhone"))} {...register("clientPhone")} />
                </Field>
                <Field label={t.client.whatsapp} htmlFor="client-whatsapp">
                  <input id="client-whatsapp" type="tel" placeholder={t.client.whatsappPlaceholder} className={inputClass(false)} {...register("clientWhatsapp")} />
                </Field>
                <Field label={t.client.country} htmlFor="client-country">
                  <input id="client-country" type="text" autoComplete="country-name" aria-invalid={invalid("clientCountry") || undefined} className={inputClass(invalid("clientCountry"))} {...register("clientCountry")} />
                </Field>
                <Field label={t.client.city} htmlFor="client-city">
                  <input id="client-city" type="text" autoComplete="address-level2" placeholder={t.client.cityPlaceholder} aria-invalid={invalid("clientCity") || undefined} className={inputClass(invalid("clientCity"))} {...register("clientCity")} />
                </Field>
              </div>
              <fieldset className="flex flex-col gap-gutter-sm">
                <legend className="mb-gutter-sm font-label text-label-md text-on-surface-light">{t.client.profile}</legend>
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                  {CLIENT_PROFILES.map((code) => (
                    <ChoiceCard key={code} title={t.client.profiles[code].title} description={t.client.profiles[code].description}>
                      <input type="radio" value={code} className={choiceInputClass} {...register("clientProfile")} />
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
            </section>
          )}

          {/* ÉTAPE 2 — ÉVÉNEMENT */}
          {step === 2 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.event.title} description={t.event.description} />
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <Field label={t.event.name} htmlFor="event-name">
                  <input id="event-name" type="text" placeholder={t.event.namePlaceholder} aria-invalid={invalid("eventName") || undefined} className={inputClass(invalid("eventName"))} {...register("eventName")} />
                </Field>
                <Field label={t.event.type} htmlFor="event-type">
                  <select id="event-type" className={inputClass(invalid("eventType"))} {...register("eventType")}>
                    {EVENT_TYPES.map((code) => (
                      <option key={code} value={code}>{t.event.types[code]}</option>
                    ))}
                  </select>
                </Field>
                <Field label={t.event.date} htmlFor="event-date">
                  <input id="event-date" type="date" aria-invalid={invalid("eventDate") || undefined} className={inputClass(invalid("eventDate"))} {...register("eventDate")} />
                </Field>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <Field label={t.event.startTime} htmlFor="event-start">
                    <input id="event-start" type="time" aria-invalid={invalid("eventStart") || undefined} className={inputClass(invalid("eventStart"))} {...register("eventStart")} />
                  </Field>
                  <Field label={t.event.endTime} htmlFor="event-end">
                    <input id="event-end" type="time" className={inputClass(false)} {...register("eventEnd")} />
                  </Field>
                </div>
                <Field label={t.event.venue} htmlFor="event-venue">
                  <input id="event-venue" type="text" placeholder={t.event.venuePlaceholder} aria-invalid={invalid("eventVenue") || undefined} className={inputClass(invalid("eventVenue"))} {...register("eventVenue")} />
                </Field>
                <Field label={t.event.city} htmlFor="event-city">
                  <input id="event-city" type="text" placeholder={t.event.cityPlaceholder} aria-invalid={invalid("eventCity") || undefined} className={inputClass(invalid("eventCity"))} {...register("eventCity")} />
                </Field>
                <Field label={t.event.address} htmlFor="event-address" className="md:col-span-2">
                  <input id="event-address" type="text" placeholder={t.event.addressPlaceholder} aria-invalid={invalid("eventAddress") || undefined} className={inputClass(invalid("eventAddress"))} {...register("eventAddress")} />
                </Field>
                <Field label={t.event.eventDescription} htmlFor="event-description" className="md:col-span-2">
                  <textarea id="event-description" rows={3} placeholder={t.event.eventDescriptionPlaceholder} className={inputClass(false)} {...register("eventDescription")} />
                </Field>
              </div>
            </section>
          )}

          {/* ÉTAPE 3 — INVITÉS */}
          {step === 3 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.guests.title} description={t.guests.description} />
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                <Field label={t.guests.total} htmlFor="guest-total">
                  <input id="guest-total" type="number" min={1} inputMode="numeric" placeholder={t.guests.totalPlaceholder} aria-invalid={invalid("guestTotal") || undefined} className={inputClass(invalid("guestTotal"), "tabular-nums")} {...register("guestTotal")} />
                </Field>
                <Field label={t.guests.invitations} htmlFor="invitation-count">
                  <input id="invitation-count" type="number" min={1} inputMode="numeric" placeholder={t.guests.invitationsPlaceholder} aria-invalid={invalid("invitationCount") || undefined} className={inputClass(invalid("invitationCount"), "tabular-nums")} {...register("invitationCount")} />
                </Field>
              </div>
              <fieldset className="flex flex-col gap-gutter-sm">
                <legend className="mb-gutter-sm font-label text-label-md text-on-surface-light">{t.guests.invitationType}</legend>
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  {INVITATION_TYPES.map((code) => (
                    <ChoiceCard key={code} align="start" title={t.guests.invitationTypes[code].title} description={t.guests.invitationTypes[code].description}>
                      <input type="radio" value={code} className={`mt-1 ${choiceInputClass}`} {...register("invitationType")} />
                    </ChoiceCard>
                  ))}
                </div>
              </fieldset>
              <fieldset className="flex flex-col gap-gutter-sm">
                <legend className="mb-gutter-sm font-label text-label-md text-on-surface-light">{t.guests.companions}</legend>
                <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
                  <ChoiceCard title={t.guests.companionsYes}>
                    <input type="radio" value="yes" className={choiceInputClass} {...register("companionsAllowed")} />
                  </ChoiceCard>
                  <ChoiceCard title={t.guests.companionsNo}>
                    <input type="radio" value="no" className={choiceInputClass} {...register("companionsAllowed")} />
                  </ChoiceCard>
                </div>
                {values.companionsAllowed === "yes" && (
                  <Field label={t.guests.companionsMax} htmlFor="companions-max" className="max-w-sm pt-gutter-xs">
                    <input id="companions-max" type="number" min={1} max={10} inputMode="numeric" aria-invalid={invalid("companionsMax") || undefined} className={inputClass(invalid("companionsMax"), "tabular-nums")} {...register("companionsMax")} />
                  </Field>
                )}
              </fieldset>
              <label className="flex cursor-pointer items-center gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/50 p-gutter-md">
                <input type="checkbox" className={choiceInputClass} {...register("addGuestsLater")} />
                <span className="font-body text-body-md text-on-surface-lavender">{t.guests.addLater}</span>
              </label>
            </section>
          )}

          {/* ÉTAPE 4 — SERVICES */}
          {step === 4 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.services.title} description={t.services.description} />
              <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
                {SERVICE_CODES.map((code) => {
                  const Icon = serviceIcons[code];
                  return (
                    <label
                      key={code}
                      className="flex cursor-pointer items-start gap-gutter-sm rounded-md border border-outline-light bg-pure-white p-gutter-md transition-colors hover:border-vibrant-purple has-checked:bg-surface-lavender/40"
                    >
                      <input type="checkbox" value={code} className={`mt-1 ${choiceInputClass}`} {...register("services")} />
                      <span className="flex flex-col gap-gutter-xs">
                        <Icon size={20} className="text-vibrant-purple" aria-hidden="true" />
                        <span className="font-title text-title-md text-on-surface-light">{t.services.items[code]}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {(selectedServices.includes("AGENTS_CONTROLE") ||
                selectedServices.includes("BRACELETS") ||
                selectedServices.includes("IMPRESSION_PHYSIQUE")) && (
                <div className="flex flex-col gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/60 p-gutter-lg">
                  <p className="font-label text-label-md text-primary-purple">{t.services.conditionalTitle}</p>
                  <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
                    {selectedServices.includes("AGENTS_CONTROLE") && (
                      <Field label={t.services.agentsCount} htmlFor="agents-count">
                        <input id="agents-count" type="number" min={1} inputMode="numeric" placeholder={t.services.agentsPlaceholder} aria-invalid={invalid("agentsCount") || undefined} className={inputClass(invalid("agentsCount"), "tabular-nums")} {...register("agentsCount")} />
                      </Field>
                    )}
                    {selectedServices.includes("BRACELETS") && (
                      <Field label={t.services.wristbandsQty} htmlFor="wristbands-qty">
                        <input id="wristbands-qty" type="number" min={10} inputMode="numeric" placeholder={t.services.wristbandsPlaceholder} aria-invalid={invalid("wristbandsQty") || undefined} className={inputClass(invalid("wristbandsQty"), "tabular-nums")} {...register("wristbandsQty")} />
                      </Field>
                    )}
                    {selectedServices.includes("IMPRESSION_PHYSIQUE") && (
                      <Field label={t.services.printCopies} htmlFor="print-copies">
                        <input id="print-copies" type="number" min={10} inputMode="numeric" placeholder={t.services.printPlaceholder} aria-invalid={invalid("printCopies") || undefined} className={inputClass(invalid("printCopies"), "tabular-nums")} {...register("printCopies")} />
                      </Field>
                    )}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ÉTAPE 5 — BUDGET */}
          {step === 5 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.budget.title} description={t.budget.description} />
              <div className="grid grid-cols-1 gap-gutter-md">
                <Field label={t.budget.estimate} htmlFor="budget-estimate" className="max-w-md">
                  <input id="budget-estimate" type="text" placeholder={t.budget.estimatePlaceholder} className={inputClass(false)} {...register("budgetEstimate")} />
                </Field>
                <Field label={t.budget.specialNeeds} htmlFor="special-needs">
                  <textarea id="special-needs" rows={3} placeholder={t.budget.specialNeedsPlaceholder} className={inputClass(false)} {...register("specialNeeds")} />
                </Field>
                <Field label={t.budget.instructions} htmlFor="extra-instructions">
                  <textarea id="extra-instructions" rows={3} placeholder={t.budget.instructionsPlaceholder} className={inputClass(false)} {...register("extraInstructions")} />
                </Field>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface-light">{t.budget.fileLabel}</span>
                  <label
                    htmlFor="ref-file"
                    className="flex cursor-pointer flex-col items-center justify-between gap-gutter-md rounded-md border border-dashed border-outline-light bg-surface-lavender/40 p-gutter-lg transition-colors hover:border-vibrant-purple sm:flex-row"
                  >
                    <div className="flex items-center gap-gutter-md">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-base border border-outline-light bg-pure-white text-vibrant-purple">
                        <UploadCloud size={20} aria-hidden="true" />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-on-surface-light">{file ? file.name : t.budget.filePrompt}</span>
                        <span className="font-body text-body-sm text-muted-light">{t.budget.fileHint}</span>
                      </div>
                    </div>
                    <span className="rounded-full border border-primary-purple px-4 py-2 font-label text-label-md text-primary-purple">
                      {t.budget.fileButton}
                    </span>
                    <input id="ref-file" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={onFileChange} className="sr-only" />
                  </label>
                  {fileError && <p role="alert" className="font-label text-label-sm text-error">{fileError}</p>}
                </div>
              </div>
            </section>
          )}

          {/* ÉTAPE 6 — RÉCAPITULATIF */}
          {step === 6 && (
            <section className="flex flex-col gap-gutter-lg">
              <StepHeader eyebrow={stepLabel} title={t.summary.title} description={t.summary.description} />
              <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
                {[
                  {
                    key: "client",
                    title: t.summary.sections.client,
                    target: 1,
                    rows: [
                      [l.name, summaryValue(values.clientName)],
                      [l.email, summaryValue(values.clientEmail)],
                      [l.phone, summaryValue(values.clientPhone)],
                      [l.location, `${summaryValue(values.clientCity)}, ${summaryValue(values.clientCountry)}`],
                      [l.profile, nameOfProfile],
                    ],
                  },
                  {
                    key: "event",
                    title: t.summary.sections.event,
                    target: 2,
                    rows: [
                      [l.event, `${summaryValue(values.eventName)} (${t.event.types[values.eventType]})`],
                      [l.dateTime, `${summaryValue(formatDate(values.eventDate))} ${l.at} ${summaryValue(values.eventStart)}`],
                      [l.venue, `${summaryValue(values.eventVenue)} — ${summaryValue(values.eventCity)}`],
                    ],
                  },
                  {
                    key: "guests",
                    title: t.summary.sections.guests,
                    target: 3,
                    rows: [
                      [l.guestsEstimated, summaryValue(values.guestTotal)],
                      [l.invitationsWanted, summaryValue(values.invitationCount)],
                      [l.format, t.guests.invitationTypes[values.invitationType].title],
                      [l.companions, values.companionsAllowed === "yes" ? l.yes : l.no],
                    ],
                  },
                  {
                    key: "services",
                    title: t.summary.sections.services,
                    target: 4,
                    rows: [
                      [l.services, selectedServices.length ? selectedServices.map((code) => t.services.items[code]).join(", ") : l.noneSelected],
                      [l.budget, summaryValue(values.budgetEstimate, l.notSpecified)],
                    ],
                  },
                ].map((card) => (
                  <div key={card.key} className="flex flex-col gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/35 p-gutter-md">
                    <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-light pb-2">
                      <h3 className="font-title text-title-md text-on-surface-light">{card.title}</h3>
                      <button type="button" onClick={() => goToStep(card.target)} className="cursor-pointer font-label text-label-sm text-vibrant-purple hover:text-primary-purple">
                        {t.summary.edit}
                      </button>
                    </div>
                    <dl className="flex flex-col gap-1 font-body text-body-sm text-muted-light">
                      {card.rows.map(([label, value]) => (
                        <div key={label}>
                          <dt className="inline font-semibold">{label} : </dt>
                          <dd className="inline">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
              <label className="flex cursor-pointer items-start gap-gutter-sm rounded-base border border-outline-light bg-surface-lavender/60 p-gutter-md">
                <input type="checkbox" aria-invalid={invalid("consent") || undefined} className={`mt-1 ${choiceInputClass}`} {...register("consent")} />
                <span className="font-body text-body-sm text-on-surface-lavender">{t.summary.consent}</span>
              </label>
            </section>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-light pt-gutter-md">
            {step > 1 && (
              <button
                type="button"
                onClick={() => goToStep(step - 1)}
                className="inline-flex cursor-pointer items-center justify-center gap-gutter-xs rounded-full border border-outline-light bg-pure-white px-gutter-lg py-3 font-label text-label-lg text-on-surface-light transition-colors hover:bg-surface-lavender"
              >
                <ArrowLeft size={18} aria-hidden="true" />
                {t.nav.previous}
              </button>
            )}
            <div className="ml-auto flex items-center gap-gutter-sm">
              {step < TOTAL_STEPS ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-xl py-3.5 font-label text-label-lg text-on-primary shadow-md transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                >
                  {t.nav.next}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-xl py-3.5 font-label text-label-lg text-on-primary shadow-md transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75"
                >
                  {submitting && (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-pure-white/30 border-t-pure-white" aria-hidden="true" />
                  )}
                  {submitting ? t.nav.submitting : t.nav.submit}
                  {!submitting && <Send size={18} aria-hidden="true" />}
                </button>
              )}
            </div>
          </footer>
        </form>
      </main>
    </div>
  );
}
