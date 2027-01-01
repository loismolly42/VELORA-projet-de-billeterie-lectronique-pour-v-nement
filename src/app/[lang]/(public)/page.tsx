import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Advantages } from "@/components/landing/advantages";
import { Faq } from "@/components/landing/faq";
import { FinalCta } from "@/components/landing/final-cta";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { Intro } from "@/components/landing/intro";
import { Packs } from "@/components/landing/packs";
import { Showcase } from "@/components/landing/showcase";
import { Steps } from "@/components/landing/steps";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicInfoTexts } from "@/i18n/dictionaries/public-info";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return { title: meta.homeTitle, description: meta.homeDescription };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { landing } = getDictionary(lang);

  return (
    <>
      <Hero t={landing.hero} lang={lang} />
      <Intro t={landing.intro} />
      <Features t={landing.features} />
      <Steps t={landing.steps} />
      <Showcase t={landing.showcase} />
      <Packs t={landing.packs} lang={lang} termsLabel={publicInfoTexts(lang).sales.packsLink} />
      <Advantages t={landing.advantages} />
      <Faq t={landing.faq} />
      <FinalCta t={landing.finalCta} lang={lang} />
    </>
  );
}
