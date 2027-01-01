import type { Locale } from "../config";

// Textes des pages publiques alimentées par l'administration (contact, à propos,
// conditions de vente). Fichier à part : fr.ts et en.ts restent inchangés.

const fr = {
    loading: "Chargement…",
    unavailable: "Ces informations sont momentanément indisponibles.",
    noContact: "Les coordonnées seront bientôt publiées.",
    links: { about: "À propos", contact: "Nous contacter", sales: "Conditions de vente" },
    contact: { title: "Contact", intro: "Une question sur vos invitations ou le contrôle d'accès ? Écrivez-nous." },
    about: {
        title: "À propos de VELORA",
        intro: "Invitations numériques et contrôle d'accès pour vos événements privés.",
        fallback: "VELORA est une plateforme d'invitations numériques et de contrôle d'accès pour les événements privés.",
        contact: "Nous joindre",
    },
    sales: {
        title: "Conditions de vente",
        intro: "À consulter avant toute commande d'une offre ou d'un pack.",
        updated: "Dernière mise à jour :",
        empty: "Les conditions de vente ne sont pas encore publiées.",
        contactUs: "Nous contacter",
        packsLink: "Consulter les conditions de vente",
    },
};

const en: typeof fr = {
    loading: "Loading…",
    unavailable: "This information is temporarily unavailable.",
    noContact: "Contact details will be published soon.",
    links: { about: "About", contact: "Contact us", sales: "Terms of sale" },
    contact: { title: "Contact", intro: "A question about your invitations or access control? Write to us." },
    about: {
        title: "About VELORA",
        intro: "Digital invitations and access control for your private events.",
        fallback: "VELORA is a digital invitation and access control platform for private events.",
        contact: "Reach us",
    },
    sales: {
        title: "Terms of sale",
        intro: "Please read before ordering any offer or pack.",
        updated: "Last updated:",
        empty: "The terms of sale have not been published yet.",
        contactUs: "Contact us",
        packsLink: "Read the terms of sale",
    },
};

export type PublicInfoTexts = typeof fr;

export const publicInfoTexts = (lang: Locale): PublicInfoTexts => (lang === "fr" ? fr : en);
