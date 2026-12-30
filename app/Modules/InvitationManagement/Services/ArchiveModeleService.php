<?php

namespace App\Modules\InvitationManagement\Services;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;
use ZipArchive;

/**
 * Contrôle un ZIP de modèle et l'extrait sur le disque privé.
 * Au moindre refus, le dossier de l'extraction est entièrement supprimé.
 */
class ArchiveModeleService
{
    /**
     * @return array{cle: string, manifest: array<string, mixed>, empreinte: string, taille: int}
     */
    public function extraire(string $chemin): array
    {
        $zip = new ZipArchive;

        if ($zip->open($chemin, ZipArchive::RDONLY) !== true) {
            $this->refuser(['Le fichier n’est pas une archive ZIP lisible.']);
        }

        $cle = Str::random(40);
        $disque = Storage::disk(config('modeles.disque'));
        $dossier = config('modeles.dossier').'/'.$cle;

        try {
            $entrees = $this->entrees($zip);
            $taille = $this->ecrire($zip, $entrees, $disque, $dossier);
            $noms = array_map('strval', array_keys($entrees));
            $manifest = $this->manifest($noms, $disque, $dossier);
            $this->refuserRessourcesExternes($noms, $disque, $dossier);
        } catch (Throwable $erreur) {
            $disque->deleteDirectory($dossier);
            throw $erreur;
        } finally {
            $zip->close();
        }

        return [
            'cle' => $cle,
            // La liste des fichiers sert de liste blanche au moment de les servir.
            'manifest' => [...$manifest, 'fichiers' => $noms],
            'empreinte' => hash_file('sha256', $chemin),
            'taille' => $taille,
        ];
    }

    /**
     * Contrôle tous les noms avant d'écrire quoi que ce soit.
     *
     * @return array<string, int> chemin relatif => position dans l'archive
     */
    private function entrees(ZipArchive $zip): array
    {
        $entrees = [];

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $nom = $zip->getNameIndex($i);

            // Dossiers et fichiers ajoutés par macOS ou Windows : ignorés.
            if ($nom === false || str_ends_with($nom, '/') || preg_match('~(^|/)(__MACOSX/|\.DS_Store$|Thumbs\.db$|desktop\.ini$)~i', $nom)) {
                continue;
            }

            $this->controlerNom($nom);

            if ($zip->getExternalAttributesIndex($i, $systeme, $attributs)
                && $systeme === ZipArchive::OPSYS_UNIX && (($attributs >> 16) & 0170000) === 0120000) {
                $this->refuser(["Lien symbolique interdit : $nom"]);
            }

            $entrees[$nom] = $i;
        }

        if ($entrees === []) {
            $this->refuser(['L’archive est vide.']);
        }
        if (count($entrees) > config('modeles.fichiers_max')) {
            $this->refuser(['Trop de fichiers ('.config('modeles.fichiers_max').' maximum).']);
        }

        // « Compresser un dossier » ajoute un dossier racine : on le retire.
        $racine = $this->racine(array_map('strval', array_keys($entrees)));
        $relatives = [];
        foreach ($entrees as $nom => $i) {
            $relatives[substr((string) $nom, strlen($racine))] = $i;
        }

        return $relatives;
    }

    /**
     * Décompresse par blocs : la mémoire reste faible et la taille réelle est
     * comptée, car celle qu'annonce une archive peut mentir.
     *
     * @param  array<string, int>  $entrees
     */
    private function ecrire(ZipArchive $zip, array $entrees, Filesystem $disque, string $dossier): int
    {
        $maximum = config('modeles.decompresse_max_octets');
        $total = 0;

        foreach ($entrees as $nom => $i) {
            $source = $zip->getStreamIndex($i);
            if ($source === false) {
                $this->refuser(["Fichier illisible (archive abîmée ou protégée par mot de passe) : $nom"]);
            }

            $copie = tmpfile();
            try {
                while (! feof($source)) {
                    $bloc = fread($source, 65536);
                    if ($bloc === false) {
                        $this->refuser(["Fichier illisible (archive abîmée) : $nom"]);
                    }
                    $total += strlen($bloc);
                    if ($total > $maximum) {
                        $this->refuser(['L’archive décompressée dépasse '.intdiv($maximum, 1024 * 1024).' Mo.']);
                    }
                    fwrite($copie, $bloc);
                }

                rewind($copie);
                if (! $disque->writeStream("$dossier/$nom", $copie)) {
                    throw new \RuntimeException("Écriture impossible : $nom");
                }
            } finally {
                fclose($source);
                if (is_resource($copie)) {
                    fclose($copie);
                }
            }
        }

        return $total;
    }

    private function controlerNom(string $nom): void
    {
        $segments = explode('/', $nom);

        foreach ($segments as $segment) {
            // Ni remontée de dossier, ni fichier caché, ni caractères spéciaux.
            // Un point ou une espace en fin de nom est refusé par Windows.
            if (! preg_match('/^[A-Za-z0-9_\-]([A-Za-z0-9_\-. ()]*[A-Za-z0-9_\-()])?$/D', $segment)) {
                $this->refuser(["Nom de fichier non autorisé (lettres sans accent, chiffres, espaces, . _ - uniquement) : $nom"]);
            }
        }

        if (strlen($nom) > 180) {
            $this->refuser(["Chemin trop long : $nom"]);
        }

        $extension = strtolower(pathinfo($nom, PATHINFO_EXTENSION));
        if (! array_key_exists($extension, config('modeles.types'))) {
            $this->refuser(["Type de fichier non autorisé : $nom"]);
        }
    }

    /**
     * @param  list<string>  $noms
     */
    private function racine(array $noms): string
    {
        if (in_array('manifest.json', $noms, true)) {
            return '';
        }

        $racine = explode('/', $noms[0])[0].'/';

        foreach ($noms as $nom) {
            if (! str_starts_with($nom, $racine)) {
                return '';
            }
        }

        return $racine;
    }

    /**
     * @param  list<string>  $noms
     * @return array<string, mixed>
     */
    private function manifest(array $noms, Filesystem $disque, string $dossier): array
    {
        $present = array_flip($noms);

        if (! isset($present['manifest.json'])) {
            $this->refuser(['Fichier manifest.json absent à la racine de l’archive.']);
        }

        // Les éditeurs Windows ajoutent parfois un BOM en tête de fichier.
        $brut = json_decode(preg_replace('/^\xEF\xBB\xBF/', '', (string) $disque->get("$dossier/manifest.json")), true);
        if (! is_array($brut)) {
            $this->refuser(['manifest.json n’est pas un JSON valide.']);
        }

        $manifest = [
            'velora' => $brut['velora'] ?? null,
            'nom' => is_string($brut['nom'] ?? null) ? trim($brut['nom']) : '',
            'description' => $brut['description'] ?? null,
            'categorie' => $brut['categorie'] ?? 'AUTRE',
            'type' => $brut['type'] ?? 'INTERACTIVE',
            'entree' => $brut['entree'] ?? 'index.html',
            'miniature' => $brut['miniature'] ?? null,
            'fonctions' => $brut['fonctions'] ?? [],
        ];
        $erreurs = [];

        if ($manifest['velora'] !== 1) {
            $erreurs[] = 'manifest.json : "velora" doit valoir 1.';
        }
        if ($manifest['nom'] === '' || mb_strlen($manifest['nom']) > 255) {
            $erreurs[] = 'manifest.json : "nom" est obligatoire (255 caractères maximum).';
        }
        if ($manifest['description'] !== null && ! is_string($manifest['description'])) {
            $erreurs[] = 'manifest.json : "description" doit être un texte.';
        }
        foreach (['categorie' => 'categories', 'type' => 'experiences'] as $champ => $liste) {
            if (! in_array($manifest[$champ], config("modeles.$liste"), true)) {
                $erreurs[] = "manifest.json : \"$champ\" doit être l’une des valeurs : ".implode(', ', config("modeles.$liste")).'.';
            }
        }
        if (! is_string($manifest['entree']) || ! str_ends_with($manifest['entree'], '.html') || ! isset($present[$manifest['entree']])) {
            $erreurs[] = 'manifest.json : "entree" doit désigner un fichier .html présent dans l’archive.';
        }
        if ($manifest['miniature'] !== null
            && (! is_string($manifest['miniature']) || ! preg_match('/\.(png|jpe?g|webp)$/i', $manifest['miniature']) || ! isset($present[$manifest['miniature']]))) {
            $erreurs[] = 'manifest.json : "miniature" doit désigner une image PNG, JPG ou WebP de l’archive.';
        }
        if (! is_array($manifest['fonctions']) || array_filter($manifest['fonctions'], fn ($f) => ! in_array($f, config('modeles.fonctions'), true))) {
            $erreurs[] = 'manifest.json : "fonctions" est une liste parmi : '.implode(', ', config('modeles.fonctions')).'.';
        }

        if ($erreurs !== []) {
            $this->refuser($erreurs);
        }

        $manifest['fonctions'] = array_values(array_unique($manifest['fonctions']));

        return $manifest;
    }

    /**
     * Chaque modèle doit être autonome. Ce contrôle couvre le HTML, le CSS et le SVG ;
     * la politique de sécurité (CSP) bloque de toute façon le reste à l'exécution.
     *
     * @param  list<string>  $noms
     */
    private function refuserRessourcesExternes(array $noms, Filesystem $disque, string $dossier): void
    {
        $attribut = '~(?:\s|:)(?:src|srcset|href|poster|data|action)\s*=\s*["\']?\s*((?:https?:)?//[^"\'\s>]+)~i';
        $style = '~(?:url\(\s*["\']?|@import\s+["\'])\s*((?:https?:)?//[^"\'\s)]+)~i';
        $erreurs = [];

        foreach ($noms as $nom) {
            $extension = strtolower(pathinfo($nom, PATHINFO_EXTENSION));
            $motifs = match ($extension) {
                'html', 'svg' => [$attribut, $style],
                'css' => [$style],
                default => [],
            };

            $contenu = $motifs === [] ? '' : (string) $disque->get("$dossier/$nom");

            foreach ($motifs as $motif) {
                preg_match_all($motif, $contenu, $trouves);
                foreach ($trouves[1] as $lien) {
                    $erreurs["$nom $lien"] = "Ressource externe dans $nom : ".Str::limit($lien, 120);
                }
            }
        }

        if ($erreurs !== []) {
            $this->refuser(array_slice(array_values($erreurs), 0, 20));
        }
    }

    /**
     * @param  list<string>  $erreurs
     */
    private function refuser(array $erreurs): never
    {
        throw ValidationException::withMessages(['archive' => $erreurs]);
    }
}
