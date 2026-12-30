/*
 * Pont entre un modèle et VELORA (protocole 1). À inclure tel quel avant votre script.
 * Ouvert directement dans un navigateur, le modèle reçoit des données de démonstration.
 */
(function () {
  "use strict";
  var seul = window.parent === window;
  var donnees = null;
  var attenteDonnees = [];
  var attenteReponse = [];

  function envoyer(message) {
    message.velora = 1;
    if (!seul) window.parent.postMessage(message, "*");
  }

  function recevoir(nouvelles) {
    donnees = nouvelles;
    attenteDonnees.splice(0).forEach(function (suite) { suite(donnees); });
  }

  function reponse(valeur) {
    if (donnees) donnees.reponse = valeur;
    attenteReponse.forEach(function (suite) { suite(valeur); });
  }

  window.addEventListener("message", function (event) {
    var message = event.data;
    if (event.source !== window.parent || !message || message.velora !== 1) return;
    if (message.type === "donnees") recevoir(message.donnees);
    if (message.type === "reponse") reponse(message.valeur);
  });

  window.Velora = {
    /** Appelle `suite(donnees)` dès que les données du billet sont disponibles. */
    pret: function (suite) { if (donnees) suite(donnees); else attenteDonnees.push(suite); },
    /** valeur : "CONFIRME" ou "DECLINE". */
    repondre: function (valeur) {
      if (seul) reponse(valeur);
      else envoyer({ type: "action", action: "rsvp", valeur: valeur });
    },
    /** Appelle `suite(valeur)` quand VELORA a enregistré la réponse. */
    surReponse: function (suite) { attenteReponse.push(suite); },
    calendrier: function () { envoyer({ type: "action", action: "calendrier" }); },
    lieu: function () { envoyer({ type: "action", action: "lieu" }); },
    /** Affiche le QR code en grand, dessiné par VELORA. */
    qr: function () { envoyer({ type: "action", action: "qr" }); }
  };

  if (seul) {
    var faux = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#fff'/>"
      + "<path fill='#160B25' d='M10 10h25v25H10zM65 10h25v25H65zM10 65h25v25H10zM45 45h10v10H45zM60 60h15v15H60zM80 80h10v10H80z'/>"
      + "<text x='50' y='56' font-size='14' text-anchor='middle' fill='#6D28D9'>DEMO</text></svg>";
    recevoir({
      apercu: true,
      evenement: { titre: "Mariage de Marie et Daniel", celebres: "Marie & Daniel", message: "Ont le plaisir de vous convier à leur mariage", type: "MARIAGE", date: "Samedi 20 mars 2027", heure: "15h00", dateDebut: "2027-03-20T15:00:00", lieu: "Jardin des Élégances, Douala", adresse: "" },
      invite: { nom: "Jean Dupont", places: 1, typeBillet: "VIP" },
      billet: { reference: "VLR-DEMO0001", statut: "VALIDE", qr: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(faux) },
      reponse: null,
      fonctions: ["rsvp", "calendrier", "lieu"]
    });
  } else {
    envoyer({ type: "pret" });
  }
})();
