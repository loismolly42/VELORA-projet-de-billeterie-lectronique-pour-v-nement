import { Activity, Lock, WandSparkles, Zap, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

const advantages: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Zap,
    title: "Simplicité d'utilisation",
    text: "Prenez en main l'ensemble de votre événement depuis une interface claire et intuitive.",
  },
  {
    icon: WandSparkles,
    title: "Invitations personnalisées",
    text: "Chaque carton reflète votre style grâce à des visuels et informations sur mesure.",
  },
  {
    icon: Lock,
    title: "Sécurité des accès",
    text: "Chaque billet numérique est protégé par un QR code individuel à usage contrôlé.",
  },
  {
    icon: Activity,
    title: "Suivi des entrées en temps réel",
    text: "Visualisez instantanément le nombre d'invités arrivés et l'état de l'accueil.",
  },
];

export function Advantages() {
  return (
    <section className="bg-deep-aubergine py-section-y-mobile text-on-surface-dark lg:py-section-y">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          title="Pourquoi choisir VELORA ?"
          description="Une plateforme pensée pour allier l'élégance d'une maison de réception et la fiabilité d'un système d'accès moderne."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {advantages.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="flex h-full flex-col gap-gutter-md rounded-md border border-outline-dark bg-very-dark-purple/80 p-gutter-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-base bg-primary-purple text-pure-white">
                <Icon size={20} aria-hidden="true" />
              </div>
              <h3 className="font-title text-title-lg text-pure-white">{title}</h3>
              <p className="font-body text-body-sm text-lavender">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
