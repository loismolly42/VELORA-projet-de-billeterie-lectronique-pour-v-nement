import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginAside } from "@/components/auth/login-aside";
import { routes } from "@/config";
import { LoginForm } from "@/features/identity/components/login-form";

export const metadata: Metadata = {
  title: "Connexion — VELORA",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <LoginAside />

      <main className="flex flex-col justify-center bg-pure-white px-page-margin py-gutter-xl text-on-surface-light lg:col-span-6 lg:bg-light-lavender lg:p-gutter-2xl">
        <div className="mx-auto flex w-full max-w-md flex-col gap-gutter-lg">
          <div className="hidden items-center justify-start lg:flex">
            <Link
              href={routes.home}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-muted-light transition-colors duration-150 hover:text-primary-purple"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>
          </div>

          <section
            aria-labelledby="login-title"
            className="flex flex-col gap-gutter-lg rounded-xl border border-outline-light bg-pure-white p-gutter-lg shadow-xl sm:p-gutter-xl"
          >
            <header className="flex flex-col gap-gutter-xs">
              <h2 id="login-title" className="font-display text-headline-lg text-on-surface-light">
                Connexion
              </h2>
              <p className="font-body text-body-md text-muted-light">
                Accédez à votre espace VELORA.
              </p>
            </header>

            <LoginForm />

            <div className="border-t border-outline-light pt-gutter-md text-center">
              <Link
                href={routes.register}
                className="font-label text-label-md text-vibrant-purple transition-colors hover:text-primary-purple hover:underline"
              >
                Vous souhaitez organiser un événement ?
              </Link>
            </div>
          </section>

          <div className="text-center lg:hidden">
            <Link
              href={routes.home}
              className="inline-flex items-center gap-gutter-xs font-label text-label-md text-muted-light transition-colors hover:text-primary-purple"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Retour à l&apos;accueil</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
