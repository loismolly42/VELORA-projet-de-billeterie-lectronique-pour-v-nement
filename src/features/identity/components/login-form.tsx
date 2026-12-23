"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CircleAlert, Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError, type ApiErrorInfo } from "@/lib/api/errors";
import { resolvePostLoginPath } from "@/lib/permissions";
import { login } from "../api";
import { createLoginSchema, type LoginValues } from "../schemas";

const inputBase =
  "w-full rounded-base border py-3.5 font-body text-body-md text-on-surface-light outline-hidden transition-colors duration-150 placeholder:text-muted-light/70 focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/25";

function loginErrorMessage(
  { status }: ApiErrorInfo,
  errors: Dictionary["login"]["errors"],
): string {
  if (status === 422) return errors.invalidCredentials;
  if (status === 429) return errors.tooManyAttempts;
  return errors.generic;
}

export function LoginForm({ lang, t }: { lang: Locale; t: Dictionary["login"] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const schema = useMemo(() => createLoginSchema(t.errors), [t.errors]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const clearServerError = () => setServerError(null);

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    setPending(true);
    try {
      const { user } = await login({
        identifiant: values.email.trim(),
        password: values.password,
      });
      const requested = new URLSearchParams(window.location.search).get("redirect");
      router.replace(
        resolvePostLoginPath(
          user.roles.map((role) => role.code),
          requested,
          lang,
        ),
      );
      // Le bouton reste en chargement jusqu'au changement de page.
    } catch (error) {
      setServerError(loginErrorMessage(parseApiError(error), t.errors));
      setPending(false);
    }
  }

  return (
    <>
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-gutter-sm rounded-lg border border-error/40 bg-error/10 px-gutter-md py-3 text-error"
        >
          <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-sm">{serverError}</p>
        </div>
      )}

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-gutter-md"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className="font-label text-label-md text-on-surface-light">
            {t.emailLabel}
          </label>
          <div className="relative">
            <Mail
              size={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light"
              aria-hidden="true"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder={t.emailPlaceholder}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={`${inputBase} pr-4 pl-11 ${
                errors.email ? "border-error bg-error/5" : "border-outline-light bg-pure-white"
              }`}
              {...register("email", { onChange: clearServerError })}
            />
          </div>
          {errors.email && (
            <p id="email-error" className="font-label text-label-sm text-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-gutter-sm">
            <label htmlFor="login-password" className="font-label text-label-md text-on-surface-light">
              {t.passwordLabel}
            </label>
            <Link
              href={withLocale(lang, routes.forgotPassword)}
              className="font-label text-label-sm text-vibrant-purple transition-colors hover:text-primary-purple hover:underline"
            >
              {t.forgotPassword}
            </Link>
          </div>
          <div className="relative">
            <Lock
              size={18}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-light"
              aria-hidden="true"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder={t.passwordPlaceholder}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={`${inputBase} pr-12 pl-11 ${
                errors.password ? "border-error bg-error/5" : "border-outline-light bg-pure-white"
              }`}
              {...register("password", { onChange: clearServerError })}
            />
            <button
              type="button"
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-light transition-colors hover:bg-surface-lavender hover:text-primary-purple"
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className="font-label text-label-sm text-error">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-gutter-xs inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-3.5 font-label text-label-lg text-on-primary shadow-lg transition-all duration-150 ease-out hover:opacity-95 focus-visible:ring-2 focus-visible:ring-bright-violet focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75"
        >
          {pending && (
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-pure-white/30 border-t-pure-white"
              aria-hidden="true"
            />
          )}
          <span>{pending ? t.submitting : t.submit}</span>
          {!pending && <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </form>
    </>
  );
}
