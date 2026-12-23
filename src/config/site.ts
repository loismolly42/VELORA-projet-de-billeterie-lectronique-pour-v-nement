// Configuration du site public VELORA : routes, ancres de navigation et coordonnées.
// Les textes affichés sont dans src/i18n/dictionaries.

// Chemins sans préfixe de langue : utiliser withLocale(lang, chemin) pour construire un lien.
export const routes = {
    home: "/",
    login: "/connexion",
    forgotPassword: "/mot-de-passe-oublie",
    accessRequest: "/demande-acces",
    accessRequestConfirmation: "/demande-acces/confirmation",
} as const;

// Ancres de la landing page (identifiants d'éléments HTML, indépendants de la langue).
export const mainNavItems = [
    { id: "home", href: "/#accueil" },
    { id: "features", href: "/#fonctionnalites" },
    { id: "howItWorks", href: "/#comment-ca-marche" },
    { id: "packs", href: "/#packs" },
    { id: "faq", href: "/#faq" },
    { id: "contact", href: "/#contact" },
] as const;

export type MainNavId = (typeof mainNavItems)[number]["id"];

export const footerNavIds: MainNavId[] = ["home", "features", "howItWorks", "packs", "faq"];

// TODO : remplacer par les pages légales dès qu'elles existent.
export const usefulLinkItems = [
    { id: "examples", href: "/#vitrine" },
    { id: "legal", href: "/#contact" },
    { id: "privacy", href: "/#contact" },
    { id: "terms", href: "/#contact" },
] as const;

export const contactInfo = {
    email: "bonjour@velora-events.fr",
    phone: "+33 1 86 95 00 00",
} as const;
