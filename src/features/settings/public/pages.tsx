import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { withLocale, type Locale } from "@/i18n/config";
import type { PublicInfoTexts } from "@/i18n/dictionaries/public-info";
import { ContactList } from "./contact-list";
import { getPublicSettings } from "./server";

type T = PublicInfoTexts;
const card = "rounded-lg border border-outline-light bg-surface-light p-gutter-lg shadow-xs sm:p-gutter-xl";

function Page({ title, intro, t, children }: { title: string; intro: string; t: T; children: ReactNode }) {
  return (
    <div className="bg-surface-light text-on-surface-light">
      <div className="bg-very-dark-purple py-gutter-2xl text-pure-white">
        <div className="mx-auto flex max-w-3xl flex-col gap-gutter-sm px-page-margin">
          <h1 className="font-display text-display-lg-mobile text-balance lg:text-display-lg">{title}</h1>
          <p className="font-body text-body-lg text-lavender">{intro}</p>
        </div>
      </div>
      <div className="mx-auto flex max-w-3xl flex-col gap-gutter-lg px-page-margin py-gutter-2xl">
        <Suspense fallback={<p className="font-body text-body-md text-muted-light">{t.loading}</p>}>{children}</Suspense>
      </div>
    </div>
  );
}

export function ContactPageContent({ t }: { t: T }) {
  return (
    <Page title={t.contact.title} intro={t.contact.intro} t={t}>
      <section className={card}>
        <ContactList t={t} tone="light" />
      </section>
    </Page>
  );
}

async function About({ t }: { t: T }) {
  const settings = await getPublicSettings();
  return (
    <>
      <p className="font-body text-body-lg break-words whitespace-pre-line">{settings?.description || t.about.fallback}</p>
      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h2 className="font-display text-title-lg">{t.about.contact}</h2>
        <ContactList t={t} tone="light" />
      </section>
    </>
  );
}

export function AboutPageContent({ t }: { t: T }) {
  return (
    <Page title={t.about.title} intro={t.about.intro} t={t}>
      <About t={t} />
    </Page>
  );
}

async function Sales({ t, lang }: { t: T; lang: Locale }) {
  const settings = await getPublicSettings();
  if (!settings?.conditions_vente) {
    return (
      <p className="font-body text-body-md">
        {settings ? t.sales.empty : t.unavailable}{" "}
        <Link href={withLocale(lang, "/contact")} className="text-primary underline">{t.sales.contactUs}</Link>
      </p>
    );
  }
  const updated = settings.conditions_mises_a_jour_le;
  return (
    <>
      {updated && (
        <p className="font-label text-label-md text-muted-light">
          {t.sales.updated} {new Date(updated).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}
      {/* Texte simple : aucun HTML saisi n'est interprété. */}
      <article className={`${card} font-body text-body-md break-words whitespace-pre-line`}>{settings.conditions_vente}</article>
    </>
  );
}

export function SalesTermsPageContent({ t, lang }: { t: T; lang: Locale }) {
  return (
    <Page title={t.sales.title} intro={t.sales.intro} t={t}>
      <Sales t={t} lang={lang} />
    </Page>
  );
}
