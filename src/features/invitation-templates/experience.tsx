"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { ImportedExperience } from "./imported/imported-experience";
import { resolveConfig, TEMPLATES } from "./registry";
import type { ImportedVersion, TemplateConfig, TemplateProps } from "./types";

type Props = Omit<TemplateProps, "settings" | "features"> & { config: Partial<TemplateConfig> | null | undefined; legacyTheme?: string };

export function Experience({ config, legacyTheme, ...props }: Props) {
  const resolved = resolveConfig(config, legacyTheme);
  const Template = TEMPLATES[resolved.composant].component;
  return <Template {...props} settings={resolved.reglages} features={resolved.fonctions} />;
}

/** Aperçu plein écran, sans enregistrer de réponse. */
export function PreviewDialog({ closeLabel, onClose, imported, ...props }: Omit<Props, "rsvp" | "onRespond"> & {
  closeLabel: string; onClose: () => void; imported?: ImportedVersion | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={(e) => e.target === ref.current && onClose()} aria-label="Aperçu" className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-surface-dark p-0 backdrop:bg-very-dark-purple">
      {imported
        ? <ImportedExperience version={imported} data={props.data} ticketType="STANDARD" lang={props.lang} rsvp={null} />
        : <div className="flex min-h-full flex-col"><Experience {...props} rsvp={null} /></div>}
      <button type="button" onClick={onClose} aria-label={closeLabel} className={`fixed right-3 ${imported ? "top-3" : "bottom-3"} z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-very-dark-purple text-pure-white shadow-xl`}>
        <X size={20} aria-hidden="true" />
      </button>
    </dialog>
  );
}
