import { Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";

export function FinalCta() {
  return (
    <section
      id="cta-final"
      className="bg-linear-to-br from-deep-aubergine via-primary-purple to-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-gutter-lg px-page-margin text-center">
        <h2 className="font-display text-display-lg-mobile text-balance text-pure-white lg:text-display-lg">
          Prêt à donner une nouvelle dimension à vos événements ?
        </h2>
        <p className="max-w-prose font-body text-body-lg text-pretty text-lavender">
          Créez votre premier événement et découvrez une nouvelle façon de
          gérer vos invitations.
        </p>
        <ButtonLink
          href="/#packs"
          variant="primary"
          size="lg"
          className="border border-bright-violet/50 shadow-xl"
        >
          <Sparkles size={18} aria-hidden="true" />
          Commencer avec VELORA
        </ButtonLink>
      </div>
    </section>
  );
}
