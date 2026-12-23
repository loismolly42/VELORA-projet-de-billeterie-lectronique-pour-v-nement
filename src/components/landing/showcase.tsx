import { QrCode } from "lucide-react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Dictionary } from "@/i18n/dictionaries";

const visuals = [
  { image: "/images/landing/mariage.jpg", badgeClass: "bg-primary-purple" },
  { image: "/images/landing/anniversaire.jpg", badgeClass: "bg-vibrant-purple" },
  { image: "/images/landing/soiree-privee.jpg", badgeClass: "bg-primary-purple" },
];

export function Showcase({ t }: { t: Dictionary["landing"]["showcase"] }) {
  return (
    <section
      id="vitrine"
      className="bg-linear-to-b from-deep-aubergine to-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading title={t.title} description={t.description} />
        <div className="grid grid-cols-1 items-stretch gap-gutter-xl md:grid-cols-3">
          {t.items.map((item, index) => (
            <div key={item.title} className="flex flex-col items-center gap-gutter-md">
              <div className="w-full max-w-xs rounded-xl border-4 border-outline-dark bg-very-dark-purple p-3 shadow-2xl">
                <div className="overflow-hidden rounded-lg border border-outline-dark bg-surface-card-dark">
                  <div className="relative h-40">
                    <Image
                      src={visuals[index].image}
                      alt={item.alt}
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-surface-card-dark via-transparent to-transparent" />
                  </div>
                  <div className="flex flex-col items-center gap-gutter-sm p-gutter-lg text-center">
                    <span
                      className={`rounded-full px-3 py-1 font-label text-label-sm text-pure-white ${visuals[index].badgeClass}`}
                    >
                      {item.badge}
                    </span>
                    <h3 className="font-display text-headline-md text-pure-white">{item.title}</h3>
                    <p className="font-body text-body-sm text-lavender">{item.meta}</p>
                    <div className="flex w-full items-center justify-between border-t border-outline-dark pt-gutter-sm">
                      <span className="font-mono text-mono-sm text-lavender">{item.pass}</span>
                      <QrCode size={20} className="text-bright-violet" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-center font-title text-title-md text-pure-white">{item.caption}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
