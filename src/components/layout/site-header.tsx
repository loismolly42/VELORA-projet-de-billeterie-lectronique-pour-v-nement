"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { mainNavItems, routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";

type SiteHeaderProps = {
  lang: Locale;
  nav: Dictionary["nav"];
  language: Dictionary["language"];
};

export function SiteHeader({ lang, nav, language }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-outline-dark bg-very-dark-purple/95">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-page-margin">
        <Logo lang={lang} className="shrink-0" />

        <nav
          aria-label={nav.main}
          className="hidden items-center gap-gutter-lg lg:flex"
        >
          {mainNavItems.map((item) => (
            <Link
              key={item.id}
              href={withLocale(lang, item.href)}
              className="font-body text-body-sm text-lavender transition-colors duration-150 hover:text-pure-white"
            >
              {nav.items[item.id]}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-gutter-sm lg:flex">
          <LanguageSwitcher lang={lang} t={language} />
          <ButtonLink href={withLocale(lang, routes.login)} variant="secondary" size="sm">
            {nav.login}
          </ButtonLink>
          <ButtonLink
            href={withLocale(lang, routes.accessRequest)}
            variant="primary"
            size="sm"
            className="shadow-md"
          >
            {nav.accessRequest}
          </ButtonLink>
        </div>

        <button
          type="button"
          aria-label={open ? nav.closeMenu : nav.openMenu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-outline-dark bg-surface-card-dark text-pure-white transition-colors duration-150 hover:bg-surface-dark-elevated lg:hidden"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-t border-outline-dark bg-very-dark-purple px-page-margin py-gutter-lg lg:hidden"
      >
        <nav aria-label={nav.mobile} className="flex flex-col gap-gutter-md">
          {mainNavItems.map((item) => (
            <Link
              key={item.id}
              href={withLocale(lang, item.href)}
              onClick={close}
              className="py-1 font-body text-body-md text-lavender hover:text-pure-white"
            >
              {nav.items[item.id]}
            </Link>
          ))}
          <div className="flex flex-col gap-gutter-sm border-t border-outline-dark pt-gutter-sm">
            <LanguageSwitcher lang={lang} t={language} className="self-start" />
            <div className="flex flex-col gap-gutter-sm sm:flex-row">
              <ButtonLink
                href={withLocale(lang, routes.login)}
                variant="secondary"
                size="drawer"
                onClick={close}
              >
                {nav.login}
              </ButtonLink>
              <ButtonLink
                href={withLocale(lang, routes.accessRequest)}
                variant="primary"
                size="drawer"
                onClick={close}
              >
                {nav.accessRequest}
              </ButtonLink>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
