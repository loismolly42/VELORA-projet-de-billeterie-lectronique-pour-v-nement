import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { publicInfoTexts } from "@/i18n/dictionaries/public-info";

export default async function PublicLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader lang={lang} nav={dict.nav} language={dict.language} />
      <main className="flex-1">{children}</main>
      <SiteFooter lang={lang} t={dict.footer} navLabels={dict.nav.items} info={publicInfoTexts(lang)} />
    </div>
  );
}
