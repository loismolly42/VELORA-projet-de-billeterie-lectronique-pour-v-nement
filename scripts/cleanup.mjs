// À lancer UNE seule fois, à la racine du frontend :  node scripts/cleanup.mjs
// Supprime les anciens fichiers remplacés (le zip ne peut pas supprimer, seulement ajouter).
// Sans danger si vous l'avez déjà lancé : il ignore ce qui n'existe plus.
import { existsSync, rmSync } from "node:fs";

if (!existsSync("package.json") || !existsSync("src/app")) {
  console.error("Lancez ce script depuis la racine du projet frontend (là où se trouve package.json).");
  process.exit(1);
}

const oldPaths = [
  // Ancienne arborescence sans langue (désormais sous src/app/[lang]/).
  // Si src/app/layout.tsx reste en place, la page ne s'hydrate plus : plus aucun bouton ne répond.
  "src/app/(public)",
  "src/app/(auth)",
  "src/app/(admin)",
  "src/app/(organizer)",
  "src/app/(agent)",
  "src/app/(guest)",
  "src/app/layout.tsx",
  // Ancien formulaire en 6 étapes, remplacé par le formulaire en page unique.
  "src/features/commercial/components/access-request-flow.tsx",
  "src/features/commercial/draft.ts",
  // Ancien script de nettoyage, remplacé par celui-ci.
  "scripts/remove-old-routes.mjs",
];

let removed = 0;
for (const path of oldPaths) {
  if (existsSync(path)) {
    rmSync(path, { recursive: true, force: true });
    console.log("supprimé :", path);
    removed++;
  }
}
console.log(removed ? "Terminé." : "Rien à supprimer : tout est déjà propre.");
console.log("Relancez ensuite le serveur (supprimez le dossier .next si vous aviez un problème d'affichage).");
