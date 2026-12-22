import { MailCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";

const highlights = [
  {
    icon: MailCheck,
    title: "Diffusion instantanée",
    text: "Partagez vos invitations par lien privé, SMS ou e-mail en un clic.",
  },
  {
    icon: ShieldCheck,
    title: "Accueil maîtrisé",
    text: "Validez chaque entrée le jour J avec une précision immédiate.",
  },
];

export function Intro() {
  return (
    <section className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-2xl px-page-margin lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <div className="overflow-hidden rounded-lg border border-outline-light bg-surface-lavender/40 p-gutter-md">
            <div className="relative h-80 w-full overflow-hidden rounded-md">
              <Image
                src="/images/landing/invitation-3d.jpg"
                alt="Composition visuelle d'invitation numérique VELORA et billet QR"
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="order-1 flex flex-col gap-gutter-lg lg:order-2 lg:col-span-6">
          <h2 className="font-display text-display-lg-mobile text-balance text-on-surface-light lg:text-display-lg">
            Réinventez la manière d&apos;inviter.
          </h2>
          <p className="max-w-prose font-body text-body-lg text-pretty text-muted-light">
            Fini les envois dispersés et les listes papier approximatives.
            VELORA réunit la création d&apos;invitations numériques raffinées,
            le suivi centralisé des confirmations et le contrôle d&apos;accès
            sécurisé au sein d&apos;une plateforme intuitive.
          </p>
          <div className="grid grid-cols-1 gap-gutter-md pt-gutter-xs sm:grid-cols-2">
            {highlights.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-start gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/60 p-gutter-md"
              >
                <Icon size={20} className="shrink-0 text-primary-purple" aria-hidden="true" />
                <div>
                  <h3 className="font-title text-title-md text-on-surface-light">{title}</h3>
                  <p className="font-body text-body-sm text-muted-light">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
