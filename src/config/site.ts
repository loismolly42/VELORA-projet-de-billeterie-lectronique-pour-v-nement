// Configuration du site public VELORA : navigation, liens et coordonnées.

export const routes = {
  home: "/",
  login: "/connexion",
  register: "/inscription",
} as const;

export type NavLink = { label: string; href: string };

// Liens d'ancre vers la landing page (préfixés par "/" pour fonctionner
// aussi depuis les autres pages publiques).
export const mainNav: NavLink[] = [
  { label: "Accueil", href: "/#accueil" },
  { label: "Fonctionnalités", href: "/#fonctionnalites" },
  { label: "Comment ça marche", href: "/#comment-ca-marche" },
  { label: "Nos packs", href: "/#packs" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/#contact" },
];

export const footerNav: NavLink[] = mainNav.slice(0, 5);

// TODO : remplacer par les pages légales dès qu'elles existent.
export const usefulLinks: NavLink[] = [
  { label: "Exemples d'invitations", href: "/#vitrine" },
  { label: "Mentions légales", href: "/#contact" },
  { label: "Politique de confidentialité", href: "/#contact" },
  { label: "Conditions d'utilisation", href: "/#contact" },
];

export const contactInfo = {
  email: "bonjour@velora-events.fr",
  phone: "+33 1 86 95 00 00",
  address: "Paris, France",
} as const;
