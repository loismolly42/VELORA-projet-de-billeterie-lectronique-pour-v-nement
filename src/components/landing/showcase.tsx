import { QrCode } from "lucide-react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/section-heading";

const showcases = [
  {
    badge: "Mariage",
    badgeClass: "bg-primary-purple",
    title: "Camille & Thomas",
    meta: "Samedi 14 juin • Chantilly",
    pass: "PASS #M-042",
    caption: "Invitation de mariage",
    image: "/images/landing/mariage.jpg",
    alt: "Aperçu d'invitation de mariage",
  },
  {
    badge: "Anniversaire",
    badgeClass: "bg-vibrant-purple",
    title: "Les 30 ans d'Élodie",
    meta: "Vendredi 22 août • Rooftop Paris",
    pass: "PASS #A-118",
    caption: "Invitation d'anniversaire",
    image: "/images/landing/anniversaire.jpg",
    alt: "Aperçu d'invitation d'anniversaire",
  },
  {
    badge: "Soirée privée",
    badgeClass: "bg-primary-purple",
    title: "Nuit Velours",
    meta: "Samedi 18 octobre • Le Marais",
    pass: "PASS #SP-09",
    caption: "Invitation de soirée privée",
    image: "/images/landing/soiree-privee.jpg",
    alt: "Aperçu d'invitation de soirée privée",
  },
];

export function Showcase() {
  return (
    <section
      id="vitrine"
      className="bg-linear-to-b from-deep-aubergine to-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          title="Une invitation à votre image."
          description="Découvrez comment chaque format d'événement prend vie sur le smartphone de vos invités."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-3">
          {showcases.map((item) => (
            <div key={item.title} className="flex flex-col items-center gap-gutter-md">
              <div className="w-full max-w-xs rounded-xl border-4 border-outline-dark bg-very-dark-purple p-3 shadow-2xl">
                <div className="overflow-hidden rounded-lg border border-outline-dark bg-surface-card-dark">
                  <div className="relative h-40">
                    <Image
                      src={item.image}
                      alt={item.alt}
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-surface-card-dark via-transparent to-transparent" />
                  </div>
                  <div className="flex flex-col items-center gap-gutter-sm p-gutter-lg text-center">
                    <span
                      className={`rounded-full px-3 py-1 font-label text-label-sm text-pure-white ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <h3 className="font-display text-headline-md text-pure-white">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-sm text-lavender">{item.meta}</p>
                    <div className="flex w-full items-center justify-between border-t border-outline-dark pt-gutter-sm">
                      <span className="font-mono text-mono-sm text-lavender">{item.pass}</span>
                      <QrCode size={20} className="text-bright-violet" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center font-title text-title-md text-pure-white">
                {item.caption}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
