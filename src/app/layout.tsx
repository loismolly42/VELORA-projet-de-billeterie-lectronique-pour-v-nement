import type { Metadata } from "next";
import { Instrument_Sans, Playfair, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const playfair = Playfair({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "VELORA — Invitations numériques et contrôle d'accès pour événements privés",
  description:
    "Créez, personnalisez et partagez vos invitations numériques. Gérez vos invités et sécurisez chaque accès avec VELORA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${instrumentSans.variable} ${sourceCodePro.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-surface-dark font-body text-on-surface-dark antialiased selection:bg-bright-violet selection:text-pure-white">
        {children}
      </body>
    </html>
  );
}
