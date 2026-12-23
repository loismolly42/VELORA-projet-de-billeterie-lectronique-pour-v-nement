import { Activity, Lock, WandSparkles, Zap } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Dictionary } from "@/i18n/dictionaries";

const icons = [Zap, WandSparkles, Lock, Activity];

export function Advantages({ t }: { t: Dictionary["landing"]["advantages"] }) {
  return (
    <section className="bg-deep-aubergine py-section-y-mobile text-on-surface-dark lg:py-section-y">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading title={t.title} description={t.description} />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((item, index) => {
            const Icon = icons[index];
            return (
              <div
                key={item.title}
                className="flex h-full flex-col gap-gutter-md rounded-md border border-outline-dark bg-very-dark-purple/80 p-gutter-lg"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-base bg-primary-purple text-pure-white">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-pure-white">{item.title}</h3>
                <p className="font-body text-body-sm text-lavender">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
