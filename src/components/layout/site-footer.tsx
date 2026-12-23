import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { contactInfo, footerNavIds, mainNavItems, usefulLinkItems } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Logo } from "./logo";

const socialLinkClass =
  "flex h-9 w-9 items-center justify-center rounded-full border border-outline-dark bg-surface-card-dark text-lavender transition-colors hover:border-bright-violet hover:text-pure-white";

function LinkColumn({
  title,
  links,
  className,
}: {
  title: string;
  links: { key: string; label: string; href: string }[];
  className: string;
}) {
  return (
    <div className={`flex flex-col gap-gutter-sm ${className}`}>
      <h3 className="font-title text-title-md text-pure-white">{title}</h3>
      <ul className="flex flex-col gap-gutter-xs">
        {links.map((link) => (
          <li key={link.key}>
            <Link
              href={link.href}
              className="font-body text-body-sm text-lavender hover:text-pure-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

type SiteFooterProps = {
  lang: Locale;
  t: Dictionary["footer"];
  navLabels: Dictionary["nav"]["items"];
};

export function SiteFooter({ lang, t, navLabels }: SiteFooterProps) {
  const navLinks = mainNavItems
    .filter((item) => footerNavIds.includes(item.id))
    .map((item) => ({ key: item.id, label: navLabels[item.id], href: withLocale(lang, item.href) }));
  const usefulLinks = usefulLinkItems.map((item) => ({
    key: item.id,
    label: t.useful[item.id],
    href: withLocale(lang, item.href),
  }));
  const contactHref = withLocale(lang, "/#contact");

  return (
    <footer
      id="contact"
      className="border-t border-outline-dark bg-very-dark-purple pt-gutter-2xl pb-gutter-xl text-on-surface-dark"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <div className="grid grid-cols-1 gap-gutter-xl md:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-md lg:col-span-4">
            <Logo lang={lang} className="w-fit" />
            <p className="max-w-xs font-body text-body-sm text-lavender">{t.description}</p>
            <div className="flex items-center gap-gutter-sm pt-gutter-xs">
              <Link href={contactHref} aria-label="Instagram VELORA" className={socialLinkClass}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" />
                </svg>
              </Link>
              <Link href={contactHref} aria-label="LinkedIn VELORA" className={socialLinkClass}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect x="2" y="9" width="4" height="12" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </Link>
              <Link href={contactHref} aria-label="X VELORA" className={socialLinkClass}>
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 4l16 16M20 4L4 20" />
                </svg>
              </Link>
            </div>
          </div>

          <LinkColumn title={t.navigation} links={navLinks} className="lg:col-span-2" />
          <LinkColumn title={t.usefulLinks} links={usefulLinks} className="lg:col-span-3" />

          <div className="flex flex-col gap-gutter-sm lg:col-span-3">
            <h3 className="font-title text-title-md text-pure-white">{t.contact}</h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li className="flex items-center gap-gutter-sm font-body text-body-sm text-lavender">
                <Mail size={18} className="text-bright-violet" aria-hidden="true" />
                <span>{contactInfo.email}</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-sm text-lavender">
                <Phone size={18} className="text-bright-violet" aria-hidden="true" />
                <span className="tabular-nums">{contactInfo.phone}</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-sm text-lavender">
                <MapPin size={18} className="text-bright-violet" aria-hidden="true" />
                <span>{t.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-gutter-sm border-t border-outline-dark pt-gutter-lg sm:flex-row">
          <p className="font-body text-body-sm text-lavender">{t.copyright}</p>
          <p className="font-body text-body-sm text-lavender">{t.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
