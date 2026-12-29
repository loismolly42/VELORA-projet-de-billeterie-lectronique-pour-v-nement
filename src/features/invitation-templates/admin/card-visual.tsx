import { FolderArchive } from "lucide-react";
import Image from "next/image";
import { resolveConfig } from "../registry";
import { CLASSIC_IMAGES } from "../templates/classique/card";
import { fileUrl, type ImportedVersion, type TemplateConfig } from "../types";

// Illustration des cartes du catalogue, aux couleurs réglées sur le modèle.
// Les noms et la date sont des exemples.
export function CardVisual({ config, imported }: { config: TemplateConfig | null; imported?: ImportedVersion | null }) {
  if (imported) {
    return (
      <span aria-hidden="true" className="flex h-full w-full items-center justify-center bg-very-dark-purple text-lavender">
        {imported.miniature
          // eslint-disable-next-line @next/next/no-img-element -- fichier de l'archive, servi tel quel
          ? <img src={fileUrl(imported, imported.miniature)} alt="" className="h-full w-full object-cover" />
          : <FolderArchive size={40} />}
      </span>
    );
  }

  const { composant, reglages } = resolveConfig(config);

  if (composant === "enveloppe") {
    return (
      <span aria-hidden="true" className="flex h-full w-full items-center justify-center" style={{ background: `radial-gradient(circle at 20% 20%, #fffdf8 0%, ${reglages.fond} 65%, ${reglages.fond} 100%)` }}>
        <span className="flex h-32 w-56 rounded-sm border bg-[#fdf8ee] p-3 shadow-[0_10px_24px_rgba(84,58,18,0.16)]" style={{ borderColor: reglages.accent, color: reglages.encre }}>
          <span className="flex h-full w-full flex-col items-center justify-center rounded-sm border" style={{ borderColor: `${reglages.accent}66` }}>
            <span className="font-display text-title-md tracking-wide">Marie &amp; Daniel</span>
            <span className="mt-0.5 font-label text-label-sm tracking-widest uppercase">20 Mars 2027</span>
            <span className="mt-2 flex h-8 w-8 items-center justify-center rounded-full font-display text-body-sm text-pure-white shadow-md" style={{ background: reglages.accent }}>MD</span>
          </span>
        </span>
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="relative flex h-full w-full items-center justify-center">
      <Image src={CLASSIC_IMAGES[reglages.theme] ?? CLASSIC_IMAGES.imperial} alt="" fill sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw" className="object-cover" />
      <span className="absolute inset-0 bg-very-dark-purple/45" />
      <span className="relative flex h-32 w-52 flex-col items-center justify-center gap-1 rounded-sm border border-[#d4af37] bg-very-dark-purple/85 text-pure-white shadow-xl">
        <span className="font-label text-label-sm tracking-widest text-[#d4af37] uppercase">Velora Pass</span>
        <span className="font-display text-title-md">Marie &amp; Daniel</span>
        <span className="font-label text-label-sm tracking-widest text-lavender uppercase">20 Mars 2027</span>
      </span>
    </span>
  );
}
