"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";
import { mainNav, routes } from "@/config";
import { Logo } from "./logo";
import Link from "next/link";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-outline-dark bg-very-dark-purple/95">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-gutter-md px-page-margin">
        <Logo className="shrink-0" />

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-gutter-lg lg:flex"
        >
          {mainNav.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-body text-body-sm text-lavender transition-colors duration-150 hover:text-pure-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-gutter-sm lg:flex">
          <ButtonLink href={routes.login} variant="secondary" size="sm">
            Connexion
          </ButtonLink>
          <ButtonLink
            href={routes.register}
            variant="primary"
            size="sm"
            className="shadow-md"
          >
            S&apos;inscrire
          </ButtonLink>
        </div>

        <button
          type="button"
          aria-label={
            open ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"
          }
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
        <nav aria-label="Navigation mobile" className="flex flex-col gap-gutter-md">
          {mainNav.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setOpen(false)}
              className="py-1 font-body text-body-md text-lavender hover:text-pure-white"
            >
              {link.label}
            </Link>
          ))}
          <div className="flex flex-col gap-gutter-sm border-t border-outline-dark pt-gutter-sm sm:flex-row">
            <ButtonLink
              href={routes.login}
              variant="secondary"
              size="drawer"
              onClick={() => setOpen(false)}
            >
              Connexion
            </ButtonLink>
            <ButtonLink
              href={routes.register}
              variant="primary"
              size="drawer"
              onClick={() => setOpen(false)}
            >
              S&apos;inscrire
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
