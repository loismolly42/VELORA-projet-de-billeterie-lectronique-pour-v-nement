import { Mail, Palette, QrCode, ScanQrCode, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Dictionary } from "@/i18n/dictionaries";

const icons = [Mail, Palette, Users, QrCode, ScanQrCode];
const spans = [
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-3",
  "md:col-span-2 lg:col-span-3",
];

export function Features({ t }: { t: Dictionary["landing"]["features"] }) {
  return (
    <section
      id="fonctionnalites"
      className="bg-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading title={t.title} description={t.description} />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-6">
          {t.items.map((item, index) => {
            const Icon = icons[index];
            return (
              <article
                key={item.title}
                className={`flex h-full flex-col gap-gutter-md rounded-md border border-outline-dark bg-surface-card-dark p-gutter-lg text-on-surface-card-dark transition-colors duration-150 hover:border-bright-violet ${spans[index]}`}
              >
                <header className="flex flex-col gap-gutter-md">
                  <div className="flex h-12 w-12 items-center justify-center rounded-base bg-linear-to-br from-vibrant-purple to-primary-purple text-pure-white shadow-xs">
                    <Icon size={20} aria-hidden="true" />
                  </div>
                  <h3 className="font-title text-title-lg text-pure-white">{item.title}</h3>
                </header>
                <p className="font-body text-body-md text-lavender">{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
