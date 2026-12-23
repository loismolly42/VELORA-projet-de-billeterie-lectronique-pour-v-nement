import { ArrowLeft, MailCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config";
import {
  ConfirmationReference,
  ConfirmationSnapshot,
} from "@/features/commercial/components/confirmation-details";
import { hasLocale, withLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/demande-acces/confirmation">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).meta.confirmationTitle };
}

export default async function AccessRequestConfirmationPage({
  params,
}: PageProps<"/[lang]/demande-acces/confirmation">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.confirmation;

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-very-dark-purple via-deep-aubergine to-very-dark-purple text-on-surface-dark">
      <header className="border-b border-outline-dark bg-surface-dark/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md px-gutter-md py-gutter-md sm:px-gutter-lg">
          <Logo lang={lang} size="large" />
          <div className="flex items-center gap-gutter-sm">
            <LanguageSwitcher lang={lang} t={dict.language} />
            <Link
              href={withLocale(lang, routes.login)}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-dark bg-surface-card-dark px-3 py-2 text-lavender transition-colors hover:text-pure-white"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span className="font-label text-label-md">{t.portal}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-gutter-md py-gutter-xl sm:px-gutter-lg sm:py-gutter-2xl">
        <section className="flex w-full flex-col gap-gutter-xl rounded-lg border border-outline-light bg-pure-white p-gutter-lg text-on-surface-light shadow-2xl sm:p-gutter-2xl">
          <header className="flex flex-col items-center gap-gutter-md text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-outline-light bg-surface-lavender text-primary-purple shadow-xs">
              <MailCheck size={28} aria-hidden="true" />
            </div>
            <ConfirmationReference label={t.reference} />
            <h1 className="font-display text-display-lg-mobile text-balance text-on-surface-light lg:text-display-lg">
              {t.title}
            </h1>
            <p className="max-w-2xl font-body text-body-lg text-pretty text-muted-light">{t.text}</p>
          </header>

          <ConfirmationSnapshot t={t.snapshot} />

          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface-light">{t.nextTitle}</h2>
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              {t.next.map((item, index) => (
                <article
                  key={item.title}
                  className="flex items-start gap-gutter-md rounded-md border border-outline-light bg-pure-white p-gutter-md"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-lavender font-mono text-mono-sm text-primary-purple">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-md text-on-surface-light">{item.title}</h3>
                    <p className="font-body text-body-sm text-muted-light">{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-center gap-gutter-md border-t border-outline-light pt-gutter-md">
            {/* TODO : pointer vers le Studio VELORA quand son écran existera. */}
            <ButtonLink href={withLocale(lang, "/#fonctionnalites")} variant="primary" size="lg" className="shadow-md">
              {t.discoverStudio}
            </ButtonLink>
            <Link
              href={withLocale(lang, routes.home)}
              className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-outline-light bg-pure-white px-gutter-xl py-3.5 font-label text-label-lg text-on-surface-light transition-colors hover:bg-surface-lavender"
            >
              {t.backHome}
            </Link>
          </footer>
        </section>
      </main>
    </div>
  );
}
