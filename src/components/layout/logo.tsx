import { Gem } from "lucide-react";
import Link from "next/link";
import { withLocale, type Locale } from "@/i18n/config";

// Logo provisoire (pictogramme + mot-symbole), conforme à la maquette Stitch.
// À remplacer ici uniquement quand le logo définitif sera disponible.
export function Logo({
  lang,
  className = "",
  size = "default",
}: {
  lang: Locale;
  className?: string;
  size?: "default" | "large";
}) {
  return (
    <Link
      href={withLocale(lang, "/#accueil")}
      className={`inline-flex items-center gap-gutter-sm rounded-sm focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${className}`}
    >
      <span
        className={`flex items-center justify-center rounded-base bg-linear-to-br from-bright-violet to-primary-purple text-pure-white ${
          size === "large" ? "h-9 w-9 shadow-md" : "h-8 w-8 shadow-xs"
        }`}
      >
        <Gem size={18} aria-hidden="true" />
      </span>
      <span className="font-display text-headline-md tracking-wider text-pure-white">
        VELORA
      </span>
    </Link>
  );
}
