import { FolderArchive } from "lucide-react";
import Image from "next/image";
import { resolveConfig } from "./registry";
import { CLASSIC_IMAGES } from "./templates/classique/card";
import { fileUrl, type ImportedVersion, type TemplateConfig } from "./types";

export function Thumbnail({ config, imported }: { config: TemplateConfig | null; imported?: ImportedVersion | null }) {
  if (imported) {
    return (
      <span className="flex h-32 items-center justify-center bg-very-dark-purple text-lavender">
        {imported.miniature
          // eslint-disable-next-line @next/next/no-img-element -- fichier de l'archive, servi tel quel
          ? <img src={fileUrl(imported, imported.miniature)} alt="" className="h-full w-full object-cover" />
          : <FolderArchive size={32} aria-hidden="true" />}
      </span>
    );
  }
  const { composant, reglages } = resolveConfig(config);
  if (composant === "classique") {
    return (
      <span className="relative block h-32">
        <Image src={CLASSIC_IMAGES[reglages.theme] ?? CLASSIC_IMAGES.imperial} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
      </span>
    );
  }
  return (
    <span className="flex h-32 items-center justify-center" style={{ background: reglages.fond }}>
      <svg viewBox="0 0 120 70" className="h-20" aria-hidden="true">
        <rect x="2" y="2" width="116" height="66" rx="8" fill="#fbf5e9" stroke={reglages.accent} />
        <path d="M4 4L60 40L116 4" fill="none" stroke={reglages.accent} />
        <circle cx="60" cy="38" r="12" fill={reglages.accent} />
      </svg>
    </span>
  );
}
