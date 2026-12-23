import { ArrowLeft, QrCode } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Panneau d'identité de la page de connexion (colonne de gauche).
export function LoginAside({
  lang,
  t,
  language,
}: {
  lang: Locale;
  t: Dictionary["login"];
  language: Dictionary["language"];
}) {
  const a = t.aside;
  return (
    <aside className="relative flex flex-col justify-between gap-gutter-lg overflow-hidden border-b border-outline-dark bg-linear-to-br from-very-dark-purple via-deep-aubergine to-very-dark-purple px-page-margin py-gutter-lg text-pure-white lg:col-span-6 lg:border-r lg:border-b-0 lg:p-gutter-2xl">
      <div
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-bright-violet/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 -bottom-28 hidden h-96 w-96 rounded-full bg-vibrant-purple/20 blur-3xl lg:block"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col gap-gutter-sm lg:gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <Logo lang={lang} size="large" />
          <div className="flex items-center gap-gutter-sm">
            <LanguageSwitcher lang={lang} t={language} />
            <Link
              href={withLocale(lang, routes.home)}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-dark bg-surface-card-dark px-3 py-1.5 font-label text-label-sm text-lavender transition-colors hover:text-pure-white lg:hidden"
            >
              <ArrowLeft size={13} aria-hidden="true" />
              <span>{t.homeShort}</span>
            </Link>
          </div>
        </div>

        <div className="flex max-w-lg flex-col gap-gutter-xs lg:gap-gutter-md">
          <h1 className="font-display text-headline-lg text-balance text-pure-white lg:text-display-xl">
            {a.title}
          </h1>
          <p className="font-body text-body-sm text-pretty text-lavender lg:text-body-lg">{a.text}</p>
        </div>
      </div>

      <div className="relative z-10 my-auto hidden flex-col gap-gutter-md py-gutter-md lg:flex">
        <div className="relative rounded-xl border border-outline-dark bg-surface-card-dark/90 p-gutter-md shadow-2xl">
          <div className="relative overflow-hidden rounded-lg border border-outline-dark bg-surface-dark">
            <div className="relative h-72 w-full">
              <Image
                src="/images/auth/connexion-visuel.jpg"
                alt={a.imageAlt}
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-linear-to-t from-very-dark-purple/90 via-very-dark-purple/25 to-transparent" />

            <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-gutter-md rounded-lg border border-bright-violet/40 bg-surface-dark/90 p-gutter-md shadow-xl">
              <div className="flex min-w-0 items-center gap-gutter-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-base bg-linear-to-br from-bright-violet to-primary-purple text-pure-white shadow-md">
                  <QrCode size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-label text-label-sm text-lavender">{a.cardLabel}</p>
                  <p className="truncate font-title text-title-md text-pure-white">{a.cardTitle}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-bright-violet/50 bg-vibrant-purple/30 px-3 py-1 font-mono text-label-sm text-pure-white">
                {a.cardBadge}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 hidden items-center justify-between gap-gutter-md border-t border-outline-dark/80 pt-gutter-md lg:flex">
        <span className="font-label text-label-sm text-lavender">{a.footerLeft}</span>
        <span className="font-label text-label-sm text-lavender/80">{a.footerRight}</span>
      </div>
    </aside>
  );
}
