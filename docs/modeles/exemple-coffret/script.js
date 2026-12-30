(function () {
  "use strict";
  var scene = document.getElementById("scene");
  var carte = document.getElementById("carte");
  var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var minuteur;

  // Les données sont toujours écrites avec textContent, jamais avec innerHTML.
  Velora.pret(function (d) {
    document.querySelectorAll("[data-champ]").forEach(function (element) {
      var chemin = element.dataset.champ.split(".");
      var valeur = d[chemin[0]][chemin[1]];
      element.textContent = valeur || "";
      element.hidden = !valeur;
    });
    if (!d.evenement.celebres) {
      var titre = document.querySelector("h1");
      titre.textContent = d.evenement.titre;
      titre.hidden = false;
      document.querySelector(".titre").hidden = true;
    }
    document.querySelector("#qr img").src = d.billet.qr;
    document.querySelectorAll("[data-fonction]").forEach(function (element) {
      element.hidden = d.fonctions.indexOf(element.dataset.fonction) === -1;
    });
    afficherReponse(d.reponse);
  });

  function afficherReponse(valeur) {
    document.querySelectorAll("[data-reponse]").forEach(function (bouton) {
      bouton.setAttribute("aria-pressed", String(bouton.dataset.reponse === valeur));
    });
    document.getElementById("etat").textContent =
      valeur === "CONFIRME" ? "Présence confirmée. À très vite !" : valeur === "DECLINE" ? "Réponse enregistrée." : "";
    if (valeur === "CONFIRME") confettis();
  }
  Velora.surReponse(afficherReponse);

  document.getElementById("ouvrir").addEventListener("click", function () {
    scene.classList.add("ouverture");
    minuteur = setTimeout(function () {
      scene.hidden = true;
      carte.hidden = false;
      confettis();
    }, calme ? 0 : 1100);
  });
  document.getElementById("refermer").addEventListener("click", function () {
    clearTimeout(minuteur);
    carte.hidden = true;
    scene.hidden = false;
    scene.classList.remove("ouverture");
    window.scrollTo(0, 0);
  });
  document.querySelectorAll("[data-reponse]").forEach(function (bouton) {
    bouton.addEventListener("click", function () { Velora.repondre(bouton.dataset.reponse); });
  });
  document.getElementById("qr").addEventListener("click", Velora.qr);
  document.getElementById("calendrier").addEventListener("click", Velora.calendrier);
  document.getElementById("lieu").addEventListener("click", Velora.lieu);

  function confettis() {
    if (calme) return;
    var toile = document.getElementById("confettis");
    var ctx = toile.getContext("2d");
    toile.width = window.innerWidth;
    toile.height = window.innerHeight;
    var couleurs = ["#f6e27a", "#d4af37", "#c4b5fd", "#8b5cf6", "#ffffff"];
    var pieces = [];
    for (var i = 0; i < 120; i++) {
      pieces.push({ x: toile.width / 2, y: toile.height / 2, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 3, c: couleurs[i % 5], t: 4 + Math.random() * 5 });
    }
    var debut = performance.now();
    (function dessiner(maintenant) {
      ctx.clearRect(0, 0, toile.width, toile.height);
      if (maintenant - debut > 2200) return;
      pieces.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.99;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, p.t, p.t * 0.6);
      });
      requestAnimationFrame(dessiner);
    })(debut);
  }
})();
