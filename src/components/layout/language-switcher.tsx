"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { locales, persistLocale, switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

type LanguageSwitcherProps = {
  lang: Locale;
  t: Dictionary["language"];
  tone?: "dark" | "light";
  className?: string;
};

// Bascule FR / EN : même page dans l'autre langue. Ce sont de vrais liens (<a href>) :
// ils fonctionnent même si le JavaScript n'est pas encore chargé. Avec JavaScript, le
// clic conserve en plus les paramètres d'URL (ex. ?redirect=) et mémorise le choix.
export function LanguageSwitcher({ lang, t, tone = "dark", className = "" }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dark = tone === "dark";

  function handleClick(event: MouseEvent<HTMLAnchorElement>, target: Locale) {
    event.preventDefault();
    if (target === lang) return;
    persistLocale(target);
    router.replace(
      `${switchLocalePath(pathname, target)}${window.location.search}${window.location.hash}`,
    );
  }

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
          <Link
            key={code}
            href={switchLocalePath(pathname, code)}
            prefetch={false}
            lang={code}
            hrefLang={code}
            aria-current={active ? "true" : undefined}
            aria-label={code === "fr" ? t.frName : t.enName}
            onClick={(event) => handleClick(event, code)}
            className={`cursor-pointer rounded-full px-2.5 py-1 font-label text-label-sm transition-colors duration-150 ${
              active
                ? "bg-primary-purple text-pure-white"
                : dark
                  ? "text-lavender hover:text-pure-white"
                  : "text-muted-light hover:text-primary-purple"
            }`}
          >
            {t[code]}
          </Link>
        );
      })}
    </div>
  );
}
