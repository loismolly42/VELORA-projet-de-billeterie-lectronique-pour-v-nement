import { ScanQrCode, Sparkles } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button-link";
import { routes } from "@/config";

function QrCodeArt() {
  return (
    <svg
      className="h-16 w-16 shrink-0 text-very-dark-purple"
      viewBox="0 0 64 64"
      fill="currentColor"
      role="img"
      aria-label="QR Code d'accès unique"
    >
      <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="9" y="9" width="8" height="8" />
      <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="47" y="9" width="8" height="8" />
      <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="9" y="47" width="8" height="8" />
      <rect x="28" y="6" width="6" height="6" />
      <rect x="28" y="16" width="6" height="6" />
      <rect x="6" y="28" width="6" height="6" />
      <rect x="16" y="28" width="6" height="6" />
      <rect x="28" y="28" width="8" height="8" />
      <rect x="40" y="28" width="6" height="6" />
      <rect x="52" y="28" width="6" height="6" />
      <rect x="28" y="42" width="6" height="6" />
      <rect x="38" y="38" width="8" height="8" />
      <rect x="50" y="42" width="8" height="8" />
      <rect x="28" y="52" width="8" height="8" />
      <rect x="42" y="52" width="6" height="6" />
      <rect x="52" y="52" width="6" height="6" />
    </svg>
  );
}

export function Hero() {
  return (
    <section
      id="accueil"
      className="relative overflow-hidden bg-linear-to-b from-very-dark-purple via-deep-aubergine/70 to-very-dark-purple py-section-y-mobile lg:py-section-y"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-2xl px-page-margin lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-lg lg:col-span-6">
          <h1 className="font-display text-display-xl-mobile text-balance text-pure-white lg:text-display-xl">
            Vos événements méritent une invitation exceptionnelle.
          </h1>
          <p className="max-w-prose font-body text-body-lg text-pretty text-lavender">
            Créez, personnalisez et partagez vos invitations numériques. Gérez
            vos invités et sécurisez chaque accès avec VELORA.
          </p>
          <div className="flex flex-col items-stretch gap-gutter-md pt-gutter-xs sm:flex-row sm:items-center">
            <ButtonLink href={routes.register} variant="primary" className="shadow-lg">
              <Sparkles size={18} aria-hidden="true" />
              Créer mon événement
            </ButtonLink>
            <ButtonLink href="/#fonctionnalites" variant="secondary">
              Découvrir la plateforme
            </ButtonLink>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <div className="relative flex w-full max-w-md flex-col items-center">
            <div className="z-10 mb-4 hidden items-center gap-gutter-sm self-start rounded-md border border-outline-dark bg-surface-card-dark px-4 py-2.5 shadow-xl sm:flex">
              <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" />
              <span className="font-label text-label-sm text-pure-white">
                Accès vérifié en temps réel • 142 / 150 invités
              </span>
            </div>

            <div className="w-full max-w-xs rounded-xl border-4 border-outline-dark bg-very-dark-purple p-3 shadow-2xl sm:max-w-sm">
              <div className="overflow-hidden rounded-lg border border-outline-dark bg-deep-aubergine">
                <div className="relative h-44 w-full">
                  <Image
                    src="/images/landing/mariage.jpg"
                    alt="Réception de mariage élégante en soirée"
                    fill
                    priority
                    sizes="(min-width: 640px) 384px, 320px"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-deep-aubergine via-deep-aubergine/40 to-transparent" />
                  <div className="absolute right-4 bottom-3 left-4 flex items-center justify-between">
                    <span className="rounded-full bg-primary-purple px-3 py-1 font-label text-label-sm text-pure-white">
                      Mariage
                    </span>
                    <span className="font-mono text-mono-sm text-lavender">
                      14.06.2025
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-gutter-md p-gutter-lg text-center">
                  <div className="flex flex-col gap-gutter-xs">
                    <h2 className="font-display text-headline-md text-pure-white">
                      Camille &amp; Thomas
                    </h2>
                    <p className="font-body text-body-sm text-lavender">
                      Domaine de Chantilly • 18h30
                    </p>
                  </div>

                  <div className="flex w-full items-center justify-between rounded-base border border-outline-dark bg-surface-card-dark p-3">
                    <div className="text-left">
                      <p className="font-label text-label-sm text-lavender">Invitée</p>
                      <p className="font-title text-title-md text-pure-white">
                        Claire Moreau
                      </p>
                    </div>
                    <span className="rounded-full bg-surface-lavender px-2.5 py-1 font-label text-label-sm text-on-surface-lavender">
                      Confirmé
                    </span>
                  </div>

                  <div className="flex w-full items-center justify-between gap-gutter-md rounded-md bg-pure-white p-4 text-on-surface-light">
                    <div className="flex flex-col gap-gutter-xs text-left">
                      <span className="font-label text-label-sm text-muted-light">
                        Billet personnel
                      </span>
                      <span className="font-mono text-mono-sm text-very-dark-purple">
                        #VL-8492-VIP
                      </span>
                      <span className="font-body text-body-sm text-primary-purple">
                        Valide pour 2 personnes
                      </span>
                    </div>
                    <QrCodeArt />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 hidden items-center gap-gutter-sm self-end rounded-md bg-linear-to-r from-primary-purple to-vibrant-purple px-4 py-2.5 text-pure-white shadow-xl sm:flex">
              <ScanQrCode size={18} aria-hidden="true" />
              <span className="font-label text-label-sm">
                Contrôle anti-duplication actif
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
