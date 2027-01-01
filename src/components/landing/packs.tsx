import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

// Contenu statique de la maquette. Les prix « XX € » sont provisoires.
// TODO : brancher sur l'API quand une route publique des packs existera
// (GET /api/v1/packs exige aujourd'hui une authentification).
const FEATURED_INDEX = 1;

export function Packs({ t, lang, termsLabel }: { t: Dictionary["landing"]["packs"]; lang: Locale; termsLabel: string }) {
  return (
    <section
      id="packs"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading tone="light" title={t.title} description={t.description} />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3">
          {t.items.map((pack, index) => {
            const f = index === FEATURED_INDEX;
            return (
              <article
                key={pack.name}
                className={`flex h-full flex-col justify-between gap-gutter-lg rounded-lg p-gutter-xl ${
                  f
                    ? "border-2 border-bright-violet bg-very-dark-purple text-pure-white shadow-xl"
                    : "border border-outline-light bg-surface-light text-on-surface-light shadow-xs"
                }`}
              >
                <div className="flex flex-col gap-gutter-lg">
                  <header className={`flex flex-col ${f ? "gap-gutter-sm" : "gap-gutter-xs"}`}>
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <h3
                        className={`font-display text-headline-md ${
                          f ? "text-pure-white" : "text-on-surface-light"
                        }`}
                      >
                        {pack.name}
                      </h3>
                      {f && (
                        <span className="inline-flex items-center justify-center rounded-full bg-vibrant-purple px-3 py-1 font-label text-label-sm text-pure-white">
                          {t.recommended}
                        </span>
                      )}
                    </div>
                    <p className={`font-body text-body-sm ${f ? "text-lavender" : "text-muted-light"}`}>
                      {pack.quota}
                    </p>
                  </header>

                  <div className="flex items-center gap-gutter-xs">
                    <span
                      className={`font-display text-display-lg-mobile tabular-nums lg:text-display-lg ${
                        f ? "text-pure-white" : "text-primary-purple"
                      }`}
                    >
                      {t.price}
                    </span>
                    <span className={`font-body text-body-sm ${f ? "text-lavender" : "text-muted-light"}`}>
                      {pack.unit}
                    </span>
                  </div>

                  <ul className="flex flex-col gap-gutter-sm">
                    {pack.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-center gap-gutter-sm font-body text-body-md ${
                          f ? "text-pure-white" : "text-on-surface-light"
                        }`}
                      >
                        <CircleCheck
                          size={18}
                          className={`shrink-0 ${f ? "text-bright-violet" : "text-vibrant-purple"}`}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <footer>
                  <ButtonLink
                    href={withLocale(lang, routes.accessRequest)}
                    variant={f ? "primary" : "outline"}
                    className={f ? "w-full shadow-md" : "w-full"}
                  >
                    {pack.cta}
                  </ButtonLink>
                </footer>
              </article>
            );
          })}
        </div>
        <Link href={withLocale(lang, "/conditions-de-vente")} className="self-center font-label text-label-md text-primary-purple underline">{termsLabel}</Link>
      </div>
    </section>
  );
}
