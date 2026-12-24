import type { ReactNode } from "react";

// Éléments de formulaire partagés par la demande d'accès.

export function inputClass(invalid: boolean, extra = ""): string {
  return `w-full rounded-base border px-4 py-3 font-body text-body-md text-on-surface-light outline-hidden transition-colors focus:border-vibrant-purple focus:ring-2 focus:ring-vibrant-purple/25 ${
    invalid ? "border-error bg-error/5" : "border-outline-light bg-pure-white"
  } ${extra}`;
}

export const choiceInputClass = "h-4 w-4 shrink-0 accent-vibrant-purple";

export function Field({
  label,
  htmlFor,
  error,
  children,
  className = "",
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="font-label text-label-md text-on-surface-light">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="font-label text-label-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

// Section numérotée (1 à 4), commune aux quatre blocs du formulaire.
export function FormSection({
  number,
  id,
  title,
  description,
  children,
}: {
  number: number;
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-gutter-lg rounded-xl border border-outline-light bg-pure-white p-gutter-lg shadow-md sm:p-gutter-xl"
    >
      <div className="flex items-start gap-gutter-md border-b border-outline-light pb-gutter-md">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-base bg-linear-to-br from-vibrant-purple to-primary-purple font-title text-title-md text-pure-white shadow-xs">
          {number}
        </span>
        <div>
          <h2 id={id} className="font-display text-headline-md text-on-surface-light">
            {title}
          </h2>
          <p className="font-body text-body-sm text-muted-light">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
