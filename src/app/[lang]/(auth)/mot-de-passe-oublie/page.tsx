import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ForgotPasswordAside } from "@/components/auth/forgot-password-aside";
import { routes } from "@/config";
import { ForgotPasswordForm } from "@/features/identity/components/forgot-password-form";
import { hasLocale, withLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/mot-de-passe-oublie">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).meta.forgotPasswordTitle };
}

export default async function ForgotPasswordPage({
  params,
}: PageProps<"/[lang]/mot-de-passe-oublie">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = dict.forgotPassword;

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <ForgotPasswordAside lang={lang} t={t.aside} language={dict.language} />

      <main className="flex flex-col justify-center bg-pure-white px-page-margin py-gutter-xl text-on-surface-light lg:col-span-6 lg:bg-light-lavender lg:p-gutter-2xl">
        <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg rounded-xl border border-outline-light bg-pure-white p-gutter-lg shadow-xl sm:p-gutter-xl">
          <ForgotPasswordForm t={t} />

          <div className="border-t border-outline-light pt-gutter-md text-center">
            <Link
              href={withLocale(lang, routes.login)}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-vibrant-purple transition-colors hover:text-primary-purple hover:underline"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {t.backToLogin}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
