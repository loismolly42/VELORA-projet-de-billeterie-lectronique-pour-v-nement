import { Mail, Palette, QrCode, ScanQrCode, Users, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

type Feature = { icon: LucideIcon; title: string; text: string; span: string };

const features: Feature[] = [
  {
    icon: Mail,
    title: "Invitations numériques",
    text: "Créez et envoyez des invitations numériques élégantes, accessibles sur tous les smartphones sans téléchargement.",
    span: "lg:col-span-2",
  },
  {
    icon: Palette,
    title: "Personnalisation",
    text: "Adaptez chaque invitation à l'identité visuelle de votre réception : visuels, programme, lieu et code vestimentaire.",
    span: "lg:col-span-2",
  },
  {
    icon: Users,
    title: "Gestion des invités",
    text: "Pilotez votre liste d'invités, gérez les accompagnants et suivez la distribution des invitations en un coup d'œil.",
    span: "lg:col-span-2",
  },
  {
    icon: QrCode,
    title: "Billets et QR codes",
    text: "Générez un QR code unique et nominatif pour chaque invitation, prêt à être présenté à l'accueil de votre événement.",
    span: "lg:col-span-3",
  },
  {
    icon: ScanQrCode,
    title: "Contrôle d'accès",
    text: "Vérifiez les invitations en temps réel grâce au scan instantané et empêchez automatiquement toute entrée en double.",
    span: "md:col-span-2 lg:col-span-3",
  },
];

export function Features() {
  return (
    <section
      id="fonctionnalites"
      className="bg-very-dark-purple py-section-y-mobile text-on-surface-dark lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          title="Tout ce dont vous avez besoin pour votre événement."
          description="Cinq piliers technologiques pensés pour offrir une expérience irréprochable à vos invités dès la réception de leur carton numérique."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-6">
          {features.map(({ icon: Icon, title, text, span }) => (
            <article
              key={title}
              className={`flex h-full flex-col gap-gutter-md rounded-md border border-outline-dark bg-surface-card-dark p-gutter-lg text-on-surface-card-dark transition-colors duration-150 hover:border-bright-violet ${span}`}
            >
              <header className="flex flex-col gap-gutter-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-base bg-linear-to-br from-vibrant-purple to-primary-purple text-pure-white shadow-xs">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-pure-white">{title}</h3>
              </header>
              <p className="font-body text-body-md text-lavender">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
