import { BadgeCheck, CalendarPlus, Layers, UserPlus, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

const steps: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: CalendarPlus,
    title: "Créez votre événement.",
    text: "Définissez le titre, la date, le lieu et les informations essentielles de votre réception.",
  },
  {
    icon: Layers,
    title: "Choisissez votre pack.",
    text: "Sélectionnez le quota d'invitations et les options adaptées à la taille de votre événement.",
  },
  {
    icon: UserPlus,
    title: "Ajoutez vos invités et personnalisez vos invitations.",
    text: "Importez vos convives et façonnez un carton numérique fidèle à l'univers de votre soirée.",
  },
  {
    icon: BadgeCheck,
    title: "Partagez les invitations et contrôlez les accès le jour J.",
    text: "Envoyez les billets individuels et scannez chaque QR code à l'entrée en toute sérénité.",
  },
];

export function Steps() {
  return (
    <section
      id="comment-ca-marche"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          tone="light"
          title="Votre événement en quelques étapes."
          description="Un parcours fluide pour passer de l'idée à l'accueil de vos invités sans aucune friction technique."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <div
              key={title}
              className="flex h-full flex-col gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/50 p-gutter-lg"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-purple font-title text-title-md text-pure-white tabular-nums">
                  {index + 1}
                </span>
                <Icon size={24} className="text-vibrant-purple" aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-balance text-on-surface-light">
                {title}
              </h3>
              <p className="font-body text-body-sm text-muted-light">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
