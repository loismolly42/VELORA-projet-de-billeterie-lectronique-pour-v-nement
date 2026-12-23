"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, MailCheck, Mail } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { requestPasswordReset } from "../api";
import { createForgotPasswordSchema, type ForgotPasswordValues } from "../schemas";

const stepClass = "rounded-full px-3 py-1.5 text-center font-label text-label-sm transition-colors";

// Étape 1 (demande du lien) et état « envoyé » de l'écran de réinitialisation.
// L'état « envoyé » n'a pas de maquette Stitch : mise en forme provisoire.
export function ForgotPasswordForm({ t }: { t: Dictionary["forgotPassword"] }) {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const schema = useMemo(() => createForgotPasswordSchema(t.errors), [t.errors]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    setServerError(null);
    setPending(true);
    try {
      await requestPasswordReset(values.email.trim());
      setSent(true);
    } catch (error) {
      const { status } = parseApiError(error);
      setServerError(status === 429 ? t.errors.tooManyAttempts : t.errors.generic);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <ol
        aria-label={t.stepsLabel}
        className="grid grid-cols-3 gap-1 rounded-full border border-outline-light bg-surface-lavender p-1"
      >
        <li
          aria-current={sent ? undefined : "step"}
          className={`${stepClass} ${sent ? "text-muted-light" : "bg-primary-purple text-pure-white"}`}
        >
          {t.steps.request}
        </li>
        <li
          aria-current={sent ? "step" : undefined}
          className={`${stepClass} ${sent ? "bg-primary-purple text-pure-white" : "text-muted-light"}`}
        >
          {t.steps.sent}
        </li>
        <li className={`${stepClass} text-muted-light`}>{t.steps.reset}</li>
      </ol>

      {sent ? (
        <div role="status" className="flex flex-col items-center gap-gutter-md py-gutter-md text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-outline-light bg-surface-lavender text-primary-purple">
            <MailCheck size={26} aria-hidden="true" />
          </span>
          <h2 className="font-display text-headline-md text-on-surface-light">{t.sentTitle}</h2>
          <p className="font-body text-body-md text-muted-light">{t.sentText}</p>
        </div>
      ) : (
        <>
          <header className="flex flex-col gap-gutter-xs">
            <h2 className="font-display text-headline-lg text-on-surface-light">{t.title}</h2>
            <p className="font-body text-body-md text-muted-light">{t.text}</p>
          </header>

          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-gutter-sm rounded-lg border border-error/40 bg-error/10 px-gutter-md py-3 text-error"
            >
              <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm">{serverError}</p>
            </div>
          )}

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="forgot-email" className="font-label text-label-md text-on-surface-light">
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light"
                  aria-hidden="true"
                />
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder={t.emailPlaceholder}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "forgot-email-error" : undefined}
                  className={`w-full rounded-base border py-3.5 pr-4 pl-11 font-body text-body-md text-on-surface-light outline-hidden transition-colors duration-150 placeholder:text-muted-light/70 focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/25 ${
                    errors.email ? "border-error bg-error/5" : "border-outline-light bg-pure-white"
                  }`}
                  {...register("email", { onChange: () => setServerError(null) })}
                />
              </div>
              {errors.email && (
                <p id="forgot-email-error" className="font-label text-label-sm text-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={pending}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-3.5 font-label text-label-lg text-on-primary shadow-lg transition-all duration-150 ease-out hover:opacity-95 focus-visible:ring-2 focus-visible:ring-bright-violet focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75"
            >
              {pending && (
                <span
                  className="h-5 w-5 animate-spin rounded-full border-2 border-pure-white/30 border-t-pure-white"
                  aria-hidden="true"
                />
              )}
              <span>{pending ? t.submitting : t.submit}</span>
            </button>
          </form>
        </>
      )}
    </>
  );
}
