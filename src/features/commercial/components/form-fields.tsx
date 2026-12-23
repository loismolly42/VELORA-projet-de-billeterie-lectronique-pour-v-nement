import type { ReactNode } from "react";

// Éléments de formulaire partagés par les 6 étapes de la demande d'accès.

export function inputClass(invalid: boolean, extra = ""): string {
  return `w-full rounded-base border bg-pure-white px-4 py-3 font-body text-body-md text-on-surface-light outline-hidden focus:border-vibrant-purple focus:ring-2 focus:ring-bright-violet/25 ${
    invalid ? "border-error" : "border-outline-light"
  } ${extra}`;
}

export const choiceInputClass = "h-4 w-4 shrink-0 accent-vibrant-purple";

export function Field({
  label,
  htmlFor,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-gutter-xs ${className}`}>
      <label htmlFor={htmlFor} className="font-label text-label-md text-on-surface-light">
        {label}
      </label>
      {children}
    </div>
  );
}

// Carte cliquable contenant un bouton radio ou une case à cocher (passé en children).
export function ChoiceCard({
  children,
  title,
  description,
  align = "center",
}: {
  children: ReactNode;
  title: string;
  description?: string;
  align?: "center" | "start";
}) {
  return (
    <label
      className={`flex cursor-pointer gap-gutter-sm rounded-md border border-outline-light bg-pure-white p-gutter-md transition-colors hover:border-vibrant-purple has-checked:bg-surface-lavender/40 ${
        align === "start" ? "items-start" : "items-center"
      }`}
    >
      {children}
      <span className="flex flex-col gap-gutter-xs">
        <span className="font-title text-title-md text-on-surface-light">{title}</span>
        {description && (
          <span className="font-body text-body-sm text-muted-light">{description}</span>
        )}
      </span>
    </label>
  );
}

export function StepHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-gutter-xs border-b border-outline-light pb-gutter-md">
      <span className="font-label text-label-sm text-vibrant-purple">{eyebrow}</span>
      <h2 className="font-headline text-headline-lg-mobile text-on-surface-light lg:text-headline-lg">
        {title}
      </h2>
      <p className="font-body text-body-md text-muted-light">{description}</p>
    </header>
  );
}
