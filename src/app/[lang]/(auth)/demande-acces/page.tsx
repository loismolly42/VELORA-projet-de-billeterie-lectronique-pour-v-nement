import { ArrowLeft, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { routes } from "@/config";
import { AccessRequestForm } from "@/features/commercial/components/access-request-form";
import { hasLocale, withLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/demande-acces">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).meta.accessRequestTitle };
}

export default async function AccessRequestPage({ params }: PageProps<"/[lang]/demande-acces">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.accessRequest;

  return (
    <div className="flex min-h-screen flex-col bg-light-lavender text-on-surface-light">
      <header className="sticky top-0 z-40 border-b border-outline-dark bg-very-dark-purple/95">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-page-margin">
          <Logo lang={lang} className="shrink-0" />
          <div className="flex shrink-0 items-center gap-gutter-xs sm:gap-gutter-md">
            <LanguageSwitcher lang={lang} t={dict.language} />
            {/* Sur téléphone, le logo ramène déjà à l'accueil : on libère la place pour le sélecteur de langue. */}
            <Link
              href={withLocale(lang, routes.home)}
              className="hidden items-center gap-1 rounded-full px-3 py-2 font-label text-label-md text-lavender transition-colors duration-150 hover:text-pure-white sm:inline-flex"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>{t.header.back}</span>
            </Link>
            <Link
              href={withLocale(lang, routes.login)}
              className="inline-flex items-center justify-center rounded-full border border-outline-dark bg-surface-card-dark px-3.5 py-2 font-label text-label-md text-pure-white transition-colors duration-150 hover:bg-surface-dark-elevated sm:px-5 sm:py-2.5"
            >
              {t.header.login}
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-outline-dark bg-linear-to-b from-very-dark-purple via-deep-aubergine to-very-dark-purple py-gutter-xl text-pure-white lg:py-gutter-2xl">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-bright-violet/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute right-0 -bottom-24 h-96 w-96 rounded-full bg-vibrant-purple/20 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-gutter-md px-page-margin">
          <div className="inline-flex items-center gap-gutter-xs self-start rounded-full border border-outline-dark bg-surface-card-dark px-gutter-md py-1.5 text-lavender">
            <Sparkles size={18} className="text-bright-violet" aria-hidden="true" />
            <span className="font-label text-label-sm">{t.hero.badge}</span>
          </div>
          <h1 className="max-w-3xl font-display text-display-xl-mobile text-balance text-pure-white lg:text-display-xl">
            {t.hero.title}
          </h1>
          <p className="max-w-2xl font-body text-body-lg text-pretty text-lavender">{t.hero.text}</p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-page-margin py-gutter-xl lg:py-gutter-2xl">
        <AccessRequestForm lang={lang} t={t} />
      </main>
    </div>
  );
}
