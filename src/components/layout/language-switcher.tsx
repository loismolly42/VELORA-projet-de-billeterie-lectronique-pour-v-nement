"use client";

import { usePathname, useRouter } from "next/navigation";
import { locales, persistLocale, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type LanguageSwitcherProps = {
  lang: Locale;
  t: Dictionary["language"];
  tone?: "dark" | "light";
  className?: string;
};

// Bascule FR / EN : même page dans l'autre langue (en conservant les paramètres
// d'URL, par ex. ?redirect=) et mémorisation du choix dans un cookie.
export function LanguageSwitcher({ lang, t, tone = "dark", className = "" }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();

  function change(target: Locale) {
    if (target === lang) return;
    persistLocale(target);
    router.replace(
      `${switchLocalePath(pathname, target)}${window.location.search}${window.location.hash}`,
    );
  }

  const dark = tone === "dark";

  return (
    <div
      role="group"
      aria-label={t.label}
      className={`inline-flex items-center rounded-full border p-0.5 ${
        dark ? "border-outline-dark bg-surface-card-dark" : "border-outline-light bg-pure-white"
      } ${className}`}
    >
      {locales.map((code) => {
        const active = code === lang;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={active}
            aria-label={code === "fr" ? t.frName : t.enName}
            onClick={() => change(code)}
            className={`cursor-pointer rounded-full px-2.5 py-1 font-label text-label-sm transition-colors duration-150 ${
              active
                ? "bg-primary-purple text-pure-white"
                : dark
                  ? "text-lavender hover:text-pure-white"
                  : "text-muted-light hover:text-primary-purple"
            }`}
          >
            {t[code]}
          </button>
        );
      })}
    </div>
  );
}
