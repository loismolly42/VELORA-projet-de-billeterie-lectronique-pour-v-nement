// À lancer UNE seule fois, à la racine du frontend : node scripts/remove-old-routes.mjs
// Supprime l'ancienne arborescence des pages (sans langue), désormais sous src/app/[lang]/.
import { existsSync, rmSync } from "node:fs";

if (!existsSync("package.json") || !existsSync("src/app")) {
  console.error("Lancez ce script depuis la racine du projet frontend (là où se trouve package.json).");
  process.exit(1);
}

const oldPaths = [
  "src/app/(public)",
  "src/app/(auth)",
  "src/app/(admin)",
  "src/app/(organizer)",
  "src/app/(agent)",
  "src/app/(guest)",
  "src/app/layout.tsx",
];

for (const path of oldPaths) {
  if (existsSync(path)) {
    rmSync(path, { recursive: true, force: true });
    console.log("supprimé :", path);
  }
}
console.log("Terminé. Vous pouvez maintenant supprimer ce script.");
