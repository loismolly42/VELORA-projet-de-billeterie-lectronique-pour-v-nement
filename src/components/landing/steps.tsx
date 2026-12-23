import { BadgeCheck, CalendarPlus, Layers, UserPlus } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Dictionary } from "@/i18n/dictionaries";

const icons = [CalendarPlus, Layers, UserPlus, BadgeCheck];

export function Steps({ t }: { t: Dictionary["landing"]["steps"] }) {
  return (
    <section
      id="comment-ca-marche"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading tone="light" title={t.title} description={t.description} />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
          {t.items.map((item, index) => {
            const Icon = icons[index];
            return (
              <div
                key={item.title}
                className="flex h-full flex-col gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/50 p-gutter-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-purple font-title text-title-md text-pure-white tabular-nums">
                    {index + 1}
                  </span>
                  <Icon size={24} className="text-vibrant-purple" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-balance text-on-surface-light">
                  {item.title}
                </h3>
                <p className="font-body text-body-sm text-muted-light">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
