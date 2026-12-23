import { Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export function FinalCta({ t, lang }: { t: Dictionary["landing"]["finalCta"]; lang: Locale }) {
  return (
    <section
      id="cta-final"
      className="bg-linear-to-br from-deep-aubergine via-primary-purple to-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-gutter-lg px-page-margin text-center">
        <h2 className="font-display text-display-lg-mobile text-balance text-pure-white lg:text-display-lg">
          {t.title}
        </h2>
        <p className="max-w-prose font-body text-body-lg text-pretty text-lavender">{t.text}</p>
        <ButtonLink
          href={withLocale(lang, "/#packs")}
          variant="primary"
          size="lg"
          className="border border-bright-violet/50 shadow-xl"
        >
          <Sparkles size={18} aria-hidden="true" />
          {t.button}
        </ButtonLink>
      </div>
    </section>
  );
}
