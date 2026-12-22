import { ChevronDown } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";

const faqs = [
  {
    question: "Qu'est-ce que VELORA ?",
    answer:
      "VELORA est une plateforme numérique dédiée aux événements privés (mariages, anniversaires, soirées privées, galas) permettant de créer des invitations personnalisées, de gérer la liste des invités et de sécuriser les entrées par QR code.",
  },
  {
    question: "Comment créer un événement ?",
    answer:
      "Il suffit de choisir votre pack, de renseigner les informations clés de votre événement (date, lieu, horaire) puis de personnaliser le modèle d'invitation avant d'ajouter vos convives.",
  },
  {
    question: "Comment fonctionnent les invitations numériques ?",
    answer:
      "Chaque invité reçoit un lien personnel consultable directement depuis le navigateur de son smartphone. Il y retrouve le programme, le lieu et son billet d'entrée individuel.",
  },
  {
    question: "Chaque invité possède-t-il un QR code unique ?",
    answer:
      "Oui. Chaque invitation génère un QR code chiffré et nominatif. Une fois validé à l'entrée, il ne peut plus être réutilisé par une autre personne.",
  },
  {
    question: "Puis-je modifier ma liste d'invités ?",
    answer:
      "À tout moment jusqu'au jour de l'événement, vous pouvez ajouter de nouveaux invités, mettre à jour les accompagnants ou révoquer une invitation si nécessaire.",
  },
  {
    question: "Comment fonctionne le contrôle d'accès ?",
    answer:
      "Le jour J, il suffit de scanner le QR code de l'invité depuis un smartphone autorisé. La validation est instantanée et synchronisée sur tous les points d'accueil.",
  },
  {
    question: "Puis-je utiliser mes propres agents ?",
    answer:
      "Oui. Vous pouvez attribuer des accès de contrôle dédiés à votre équipe d'accueil, à vos proches ou à vos agents de sécurité pour scanner les entrées simultanément.",
  },
];

// Accordéon natif <details> : aucun JavaScript, une seule réponse ouverte à la fois.
export function Faq() {
  return (
    <section
      id="faq"
      className="bg-surface-light py-section-y-mobile text-on-surface-light lg:py-section-y"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-gutter-2xl px-page-margin">
        <SectionHeading
          tone="light"
          align="center"
          title="Questions fréquentes."
          description="Toutes les réponses essentielles pour préparer sereinement vos invitations et votre accueil."
        />
        <div className="flex flex-col gap-gutter-md">
          {faqs.map((item, index) => (
            <details
              key={item.question}
              name="faq-group"
              open={index === 0}
              className="group rounded-md border border-outline-light bg-surface-light p-gutter-lg"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-md">
                <span className="font-title text-title-md text-on-surface-light">
                  {item.question}
                </span>
                <ChevronDown
                  size={24}
                  className="shrink-0 text-primary transition-transform duration-220 ease-accordion-toggle group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="pt-gutter-md">
                <p className="font-body text-body-md text-muted-light">{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
