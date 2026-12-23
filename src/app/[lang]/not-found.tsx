import Link from "next/link";

// Les composants not-found ne reçoivent pas la langue : message bilingue.
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-gutter-md bg-linear-to-b from-very-dark-purple to-deep-aubergine px-page-margin py-section-y text-center">
      <p className="font-mono text-mono-sm text-lavender">404</p>
      <h1 className="font-display text-display-lg-mobile text-pure-white lg:text-display-lg">
        Page introuvable · Page not found
      </h1>
      <Link
        href="/"
        className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-vibrant-purple to-primary-purple px-gutter-lg py-3.5 font-label text-label-lg text-on-primary shadow-md transition-opacity duration-150 hover:opacity-95"
      >
        Accueil · Home
      </Link>
    </main>
  );
}
