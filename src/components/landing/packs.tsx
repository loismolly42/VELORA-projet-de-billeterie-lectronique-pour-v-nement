import { CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { routes } from "@/config";

type Pack = {
  name: string;
  quota: string;
  unit: string;
  features: string[];
  cta: string;
  featured?: boolean;
};

// Contenu statique de la maquette. Les prix « XX € » sont provisoires.
// TODO : brancher sur l'API quand une route publique des packs existera
// (GET /api/v1/packs exige aujourd'hui une authentification).
const packs: Pack[] = [
  {
    name: "Pack Essentiel",
    quota: "Jusqu'à 80 invitations numériques",
    unit: "/ événement",
    features: [
      "Personnalisation complète de l'invitation",
      "QR codes uniques pour chaque invité",
      "Suivi des confirmations en direct",
    ],
    cta: "Choisir ce pack",
  },
  {
    name: "Pack Signature",
    quota: "Jusqu'à 250 invitations numériques",
    unit: "/ événement",
    features: [
      "Tout le Pack Essentiel inclus",
      "Contrôle d'accès multi-appareils",
      "Protection anti-duplication instantanée",
      "Statistiques d'entrées en temps réel",
    ],
    cta: "Choisir Signature",
    featured: true,
  },
  {
    name: "Pack Prestige",
    quota: "600+ invitations ou volume sur mesure",
    unit: "/ sur devis",
    features: [
      "Tout le Pack Signature inclus",
      "Accès dédié pour vos propres agents",
      "Accompagnement prioritaire le jour J",
    ],
    cta: "Choisir Prestige",
  },
];

export function Packs() {
  return (
    <section
      id="packs"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          tone="light"
          title="Des solutions adaptées à vos événements."
          description="Des formules claires selon le nombre d'invités et le niveau d'accompagnement souhaité. Tarifs indicatifs personnalisables."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3">
          {packs.map((pack) => {
            const f = pack.featured === true;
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
                          Recommandé
                        </span>
                      )}
                    </div>
                    <p
                      className={`font-body text-body-sm ${
                        f ? "text-lavender" : "text-muted-light"
                      }`}
                    >
                      {pack.quota}
                    </p>
                  </header>

                  <div className="flex items-center gap-gutter-xs">
                    <span
                      className={`font-display text-display-lg-mobile tabular-nums lg:text-display-lg ${
                        f ? "text-pure-white" : "text-primary-purple"
                      }`}
                    >
                      XX €
                    </span>
                    <span
                      className={`font-body text-body-sm ${
                        f ? "text-lavender" : "text-muted-light"
                      }`}
                    >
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
                    href={routes.register}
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
      </div>
    </section>
  );
}
