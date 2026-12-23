import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LoginAside } from "@/components/auth/login-aside";
import { routes } from "@/config";
import { LoginForm } from "@/features/identity/components/login-form";
import { hasLocale, withLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[lang]/connexion">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).meta.loginTitle };
}

export default async function LoginPage({ params }: PageProps<"/[lang]/connexion">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.login;

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <LoginAside lang={lang} t={t} language={dict.language} />

      <main className="flex flex-col justify-center bg-pure-white px-page-margin py-gutter-xl text-on-surface-light lg:col-span-6 lg:bg-light-lavender lg:p-gutter-2xl">
        <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg">
          <div className="hidden items-center justify-start lg:flex">
            <Link
              href={withLocale(lang, routes.home)}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-muted-light transition-colors duration-150 hover:text-primary-purple"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>{t.backHome}</span>
            </Link>
          </div>

          <section
            aria-labelledby="login-title"
            className="flex flex-col gap-gutter-lg rounded-xl border border-outline-light bg-pure-white p-gutter-lg shadow-xl sm:p-gutter-xl"
          >
            <header className="flex flex-col gap-gutter-xs">
              <h2 id="login-title" className="font-display text-headline-lg text-on-surface-light">
                {t.title}
              </h2>
              <p className="font-body text-body-md text-muted-light">{t.subtitle}</p>
            </header>

            <LoginForm lang={lang} t={t} />

            <div className="border-t border-outline-light pt-gutter-md text-center">
              <Link
                href={withLocale(lang, routes.accessRequest)}
                className="font-label text-label-md text-vibrant-purple transition-colors hover:text-primary-purple hover:underline"
              >
                {t.requestAccess}
              </Link>
            </div>
          </section>

          <div className="text-center lg:hidden">
            <Link
              href={withLocale(lang, routes.home)}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-muted-light transition-colors hover:text-primary-purple"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>{t.backHome}</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
