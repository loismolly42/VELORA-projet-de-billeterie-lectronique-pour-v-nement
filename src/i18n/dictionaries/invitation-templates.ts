import type { Locale } from "../config";

const fr = {
  guest: {
    eyebrow: "Vous êtes cordialement invité(e)", title: "Invitation personnelle", for: "Pour :", open: "Ouvrir l'invitation", skip: "Passer l'animation", again: "Revoir l'enveloppe fermée",
    kind: { MARIAGE: "Célébration de mariage", ANNIVERSAIRE: "Célébration d'anniversaire", FIANCAILLES: "Célébration de fiançailles", SOIREE_PRIVEE: "Soirée privée", OTHER: "Invitation" },
    message: { MARIAGE: "Ont le plaisir de vous convier à leur mariage", OTHER: "Nous serions heureux de vous compter parmi nous" },
    date: "Date", time: "Heure", venue: "Lieu", personal: "Invitation personnelle pour :", reference: "Référence :", places: "{n} places", enlarge: "Agrandir le QR code", close: "Fermer", qr: "QR code d'entrée",
    confirm: "Confirmer ma présence", decline: "Décliner l'invitation", calendar: "Ajouter au calendrier", map: "Voir le lieu",
    confirmed: "Votre présence est confirmée.", declined: "Vous avez décliné l'invitation.", closed: "Les réponses sont closes.", failed: "La réponse n'a pas pu être envoyée. Réessayez.",
    used: "Ce billet a déjà été utilisé à l'entrée.", invalid: "Ce billet n'est plus valide.", cancelled: "Cet événement est annulé.",
    signature: "VELORA • Papeterie Digitale de Luxe", unavailable: "Votre invitation est momentanément indisponible. Réessayez dans un instant.",
    previewNote: "Aperçu : les réponses ne sont pas enregistrées.",
    showQr: "Afficher le QR code", noBridge: "Ce modèle n'a pas demandé les données du billet : vérifiez que velora.js est inclus.",
  },
  library: {
    preview: "Aperçu", empty: "Aucun modèle publié pour le moment. L'administrateur VELORA doit en publier depuis son espace.", unpublished: "Retiré de la bibliothèque",
    celebrants: "Personnes célébrées", celebrantsHint: "Exemple : Marie & Daniel. Sans valeur, le titre est affiché.", needsSave: "Enregistrez le modèle pour l'appliquer aux invitations déjà générées.",
    copy: "Copier le lien", copied: "Lien de l'invitation copié.", openPage: "Ouvrir la page de l'invité", noLink: "Lien indisponible : mettez le serveur à jour (php artisan migrate).",
    linkLine: "Votre invitation : {url}", rsvp: { none: "En attente", CONFIRME: "Confirmé", DECLINE: "Décliné" }, answered: "{yes} confirmé(s) • {no} décliné(s)",
    categories: { all: "Tous", MARIAGE: "Mariage", ANNIVERSAIRE: "Anniversaire", FIANCAILLES: "Fiançailles", SOIREE_PRIVEE: "Soirée privée", AUTRE: "Autre" },
  },
};

const en: typeof fr = {
  guest: {
    eyebrow: "You are cordially invited", title: "Personal invitation", for: "For:", open: "Open the invitation", skip: "Skip animation", again: "See the sealed envelope again",
    kind: { MARIAGE: "Wedding celebration", ANNIVERSAIRE: "Birthday celebration", FIANCAILLES: "Engagement celebration", SOIREE_PRIVEE: "Private party", OTHER: "Invitation" },
    message: { MARIAGE: "Request the pleasure of your company at their wedding", OTHER: "We would be delighted to have you with us" },
    date: "Date", time: "Time", venue: "Venue", personal: "Personal invitation for:", reference: "Reference:", places: "{n} seats", enlarge: "Enlarge QR code", close: "Close", qr: "Entry QR code",
    confirm: "Confirm attendance", decline: "Decline invitation", calendar: "Add to calendar", map: "View venue",
    confirmed: "Your attendance is confirmed.", declined: "You declined the invitation.", closed: "Replies are closed.", failed: "Your reply could not be sent. Please retry.",
    used: "This ticket has already been used at the door.", invalid: "This ticket is no longer valid.", cancelled: "This event is cancelled.",
    signature: "VELORA • Luxury Digital Stationery", unavailable: "Your invitation is temporarily unavailable. Please retry shortly.",
    previewNote: "Preview: replies are not saved.",
    showQr: "Show the QR code", noBridge: "This model did not ask for the ticket data: check that velora.js is included.",
  },
  library: {
    preview: "Preview", empty: "No published model yet. A VELORA administrator must publish one.", unpublished: "Removed from the library",
    celebrants: "Celebrated people", celebrantsHint: "Example: Marie & Daniel. If empty, the title is shown.", needsSave: "Save the model to apply it to invitations already generated.",
    copy: "Copy link", copied: "Invitation link copied.", openPage: "Open the guest page", noLink: "Link unavailable: update the server (php artisan migrate).",
    linkLine: "Your invitation: {url}", rsvp: { none: "Pending", CONFIRME: "Confirmed", DECLINE: "Declined" }, answered: "{yes} confirmed • {no} declined",
    categories: { all: "All", MARIAGE: "Wedding", ANNIVERSAIRE: "Birthday", FIANCAILLES: "Engagement", SOIREE_PRIVEE: "Private party", AUTRE: "Other" },
  },
};

export type TemplateTexts = typeof fr;
export const templateTexts = (lang: Locale): TemplateTexts => (lang === "en" ? en : fr);
