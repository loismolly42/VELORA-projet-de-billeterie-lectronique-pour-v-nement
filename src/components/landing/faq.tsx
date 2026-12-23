import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Dictionary } from "@/i18n/dictionaries";

// Accordéon natif <details> : aucun JavaScript, une seule réponse ouverte à la fois.
export function Faq({ t }: { t: Dictionary["landing"]["faq"] }) {
  return (
    <section
      id="faq"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading tone="light" align="center" title={t.title} description={t.description} />
        <div className="flex flex-col gap-gutter-md">
          {t.items.map((item, index) => (
            <details
              key={item.question}
              name="faq-group"
              open={index === 0}
              className="group rounded-md border border-outline-light bg-surface-light p-gutter-lg"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-md">
                <span className="font-title text-title-md text-on-surface-light">
                  {item.question}
                </span>
                <ChevronDown
                  size={24}
                  className="shrink-0 text-primary transition-transform duration-220 ease-accordion-toggle group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="pt-gutter-md">
                <p className="font-body text-body-md text-muted-light">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
