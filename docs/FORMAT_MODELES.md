# VELORA — Créer un modèle d'invitation à importer (format 1)

Point de départ : le dossier `modeles/exemple-coffret/` (fourni aussi en `velora-modele-exemple.zip`).

## 1. Contenu de l'archive

```
manifest.json     obligatoire, à la racine
index.html        obligatoire (ou le fichier indiqué dans "entree")
velora.js         le pont avec VELORA, à copier tel quel
style.css, script.js
assets/…          images, polices, sons, bibliothèques
miniature.png     conseillée (4:3, par exemple 600 × 450)
```

Sous Windows, « Compresser vers un fichier ZIP » sur le dossier convient : un dossier racine unique est retiré automatiquement.

## 2. manifest.json

| Champ | Obligatoire | Valeurs |
|---|---|---|
| `velora` | oui | `1` |
| `nom` | oui | 255 caractères maximum |
| `description` | non | texte |
| `categorie` | non (`AUTRE`) | `MARIAGE`, `ANNIVERSAIRE`, `FIANCAILLES`, `SOIREE_PRIVEE`, `AUTRE` |
| `type` | non (`INTERACTIVE`) | `INTERACTIVE`, `ANIMEE`, `CLASSIQUE` |
| `entree` | non (`index.html`) | fichier `.html` de l'archive |
| `miniature` | non | image `.png`, `.jpg` ou `.webp` de l'archive |
| `fonctions` | non (aucune) | liste parmi `rsvp`, `calendrier`, `lieu` |

```json
{
  "velora": 1,
  "nom": "Coffret Violet",
  "categorie": "MARIAGE",
  "type": "INTERACTIVE",
  "miniature": "miniature.png",
  "fonctions": ["rsvp", "calendrier", "lieu"]
}
```

## 3. Règles contrôlées à l'import

- Archive de 25 Mo maximum, 60 Mo une fois décompressée, 300 fichiers maximum.
- Extensions : `html css js json png jpg jpeg webp gif svg woff woff2 ttf otf mp3 mp4 webm`.
- Noms : lettres **sans accent**, chiffres, espaces, `_ - . ( )`. Pas de fichier caché.
- **Aucune ressource externe** dans le HTML, le CSS et le SVG (`https://…` ou `//…` dans `src`, `href`, `url()`, `@import`), y compris les simples liens `<a href>`.

Au moindre refus, rien n'est enregistré et la réponse liste les problèmes.

Un export Stitch charge souvent Tailwind et des polices depuis Internet : téléchargez-les et placez le CSS compilé et les polices dans l'archive.

## 4. Ce que le modèle peut faire à l'exécution

Il s'affiche dans un cadre isolé qui occupe l'écran de l'invité. Concevez-le d'abord pour mobile (320 px et plus) ; la page peut défiler.

| Permis | Bloqué |
|---|---|
| HTML, CSS, JavaScript, animations, `canvas`, SVG | `fetch`, `XMLHttpRequest`, WebSocket |
| Bibliothèques (GSAP, Lottie…) placées dans l'archive | `localStorage`, cookies |
| Sons et vidéos de l'archive (après un geste de l'invité) | `alert`, fenêtres, envoi de formulaires, téléchargements |
| Scripts et styles de l’archive ou en ligne | `eval` et `new Function` |

Conséquences : écrivez les données d'une animation Lottie dans un fichier `.js` plutôt que de la charger en `.json`. Prévoyez `prefers-reduced-motion` pour les invités sensibles aux animations.

## 5. Le pont `velora.js`

```html
<script src="velora.js"></script>
<script src="script.js"></script>
```

```js
Velora.pret(function (d) {                 // données du billet
  document.querySelector("#nom").textContent = d.invite.nom;
  document.querySelector("#qr").src = d.billet.qr;
});
Velora.repondre("CONFIRME");               // ou "DECLINE"
Velora.surReponse(function (valeur) {});   // réponse enregistrée
Velora.calendrier();                       // ajout au calendrier
Velora.lieu();                             // ouverture du lieu
Velora.qr();                               // QR code en grand
```

### Données reçues

| Clé | Contenu |
|---|---|
| `apercu` | `true` en prévisualisation : les réponses ne sont pas enregistrées |
| `evenement` | `titre`, `celebres`, `message`, `type`, `date` et `heure` (déjà mises en forme), `dateDebut`, `lieu`, `adresse` |
| `invite` | `nom`, `places`, `typeBillet` |
| `billet` | `reference`, `statut`, `qr` (image prête à afficher) |
| `reponse` | `"CONFIRME"`, `"DECLINE"` ou `null` |
| `fonctions` | fonctions à proposer : masquez les autres boutons |

`celebres`, `message`, `adresse` et `invite.nom` peuvent être vides. Écrivez toujours les données avec `textContent`, jamais avec `innerHTML`.

Ouvert directement dans un navigateur (double-clic sur `index.html`), le modèle reçoit des **données de démonstration** : vous pouvez le concevoir sans VELORA. `calendrier`, `lieu` et `qr` n'ont alors aucun effet, car c'est VELORA qui les exécute.

## 6. QR code et accès

VELORA fabrique le QR code et vérifie sa validité au scan. Le modèle reçoit une image et ne peut rien modifier côté serveur. Un bouton « Afficher le QR code », hors du cadre, sera toujours dessiné par VELORA.

## 7. Versions

- Chaque archive importée crée une version dont les fichiers ne sont jamais modifiés.
- Importer ne publie pas : la version publiée reste active jusqu'à la publication de la nouvelle.
- Une invitation garde la version publiée au moment où le modèle lui a été attribué.

## 8. Installation côté serveur

1. Dans `php.ini` : `extension=zip`, `upload_max_filesize=30M`, `post_max_size=30M`, puis redémarrer le serveur.
2. `php artisan migrate`.

Les fichiers importés sont dans `storage/app/private/modeles/` : **à inclure dans les sauvegardes**, avec la base de données.
