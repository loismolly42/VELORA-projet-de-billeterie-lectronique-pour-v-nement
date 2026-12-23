import { MailCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import type { Dictionary } from "@/i18n/dictionaries";

const icons = [MailCheck, ShieldCheck];

export function Intro({ t }: { t: Dictionary["landing"]["intro"] }) {
  return (
    <section className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-2xl px-page-margin lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <div className="overflow-hidden rounded-lg border border-outline-light bg-surface-lavender/40 p-gutter-md">
            <div className="relative h-80 w-full overflow-hidden rounded-md">
              <Image
                src="/images/landing/invitation-3d.jpg"
                alt={t.imageAlt}
                fill
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="order-1 flex flex-col gap-gutter-lg lg:order-2 lg:col-span-6">
          <h2 className="font-display text-display-lg-mobile text-balance text-on-surface-light lg:text-display-lg">
            {t.title}
          </h2>
          <p className="max-w-prose font-body text-body-lg text-pretty text-muted-light">
            {t.text}
          </p>
          <div className="grid grid-cols-1 gap-gutter-md pt-gutter-xs sm:grid-cols-2">
            {t.highlights.map((item, index) => {
              const Icon = icons[index];
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-gutter-sm rounded-md border border-outline-light bg-surface-lavender/60 p-gutter-md"
                >
                  <Icon size={20} className="shrink-0 text-primary-purple" aria-hidden="true" />
                  <div>
                    <h3 className="font-title text-title-md text-on-surface-light">{item.title}</h3>
                    <p className="font-body text-body-sm text-muted-light">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
