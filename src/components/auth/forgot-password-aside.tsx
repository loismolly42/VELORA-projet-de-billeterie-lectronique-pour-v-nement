import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Panneau d'identité de la page « mot de passe oublié » (colonne de gauche).
export function ForgotPasswordAside({
  lang,
  t,
  language,
}: {
  lang: Locale;
  t: Dictionary["forgotPassword"]["aside"];
  language: Dictionary["language"];
}) {
  return (
    <aside className="relative flex flex-col justify-between gap-gutter-lg overflow-hidden border-b border-outline-dark bg-linear-to-br from-very-dark-purple via-deep-aubergine to-very-dark-purple px-page-margin py-gutter-lg text-pure-white lg:col-span-6 lg:border-r lg:border-b-0 lg:p-gutter-2xl">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-bright-violet/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between gap-gutter-sm">
        <Logo lang={lang} size="large" />
        <div className="flex items-center gap-gutter-sm">
          <LanguageSwitcher lang={lang} t={language} />
          <Link
            href={withLocale(lang, routes.home)}
            className="inline-flex items-center gap-1.5 font-label text-label-sm text-lavender transition-colors hover:text-pure-white"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span>{t.home}</span>
          </Link>
        </div>
      </div>

      <div className="relative z-10 my-auto flex flex-col gap-gutter-md">
        <div className="flex max-w-lg flex-col gap-gutter-xs lg:gap-gutter-md">
          <h1 className="font-display text-headline-lg text-balance text-pure-white">{t.title}</h1>
          <p className="font-body text-body-sm text-pretty text-lavender lg:text-body-md">{t.text}</p>
        </div>
        <div className="relative hidden h-56 w-full overflow-hidden rounded-lg border border-outline-dark bg-surface-card-dark shadow-2xl lg:block">
          <Image
            src="/images/auth/connexion-visuel.jpg"
            alt={t.imageAlt}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="relative z-10 hidden items-center gap-gutter-lg lg:flex">
        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-lavender">
          <Lock size={14} aria-hidden="true" />
          {t.temporaryLink}
        </span>
        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-lavender">
          <ShieldCheck size={14} aria-hidden="true" />
          {t.accountProtection}
        </span>
      </div>
    </aside>
  );
}
