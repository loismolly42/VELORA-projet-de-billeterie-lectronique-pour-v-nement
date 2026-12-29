"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { TemplateConfig, TemplateProps } from "./types";

export type Setting =
  | { key: string; type: "color"; default: string }
  | { key: string; type: "select"; default: string; options: { value: string; label: string }[] };

type Template = {
  label: string;
  type: "INTERACTIVE" | "ANIMEE" | "CLASSIQUE";
  component: ComponentType<TemplateProps>;
  features: string[];
  settings: Setting[];
};

// Un nouveau design = un dossier dans templates/ et une entrée ici.
// `dynamic` : l'invité ne télécharge que le modèle de son invitation.
export const TEMPLATES: Record<string, Template> = {
  enveloppe: {
    label: "Enveloppe scellée",
    type: "INTERACTIVE",
    component: dynamic(() => import("./templates/enveloppe")),
    features: ["rsvp", "calendrier", "lieu"],
    settings: [
      { key: "accent", type: "color", default: "#b8924a" },
      { key: "encre", type: "color", default: "#241a28" },
      { key: "fond", type: "color", default: "#f3eadc" },
    ],
  },
  classique: {
    label: "Classique",
    type: "CLASSIQUE",
    component: dynamic(() => import("./templates/classique")),
    features: ["rsvp", "calendrier", "lieu"],
    settings: [{
      key: "theme", type: "select", default: "imperial",
      options: [{ value: "imperial", label: "Impérial Violet" }, { value: "nocturne", label: "Éclat Nocturne" }, { value: "lounge", label: "Lounge Aubergine" }],
    }],
  },
};

/** Invitations sans modèle (créées avant la bibliothèque) : billet classique avec leur ancien thème. */
export function resolveConfig(config: Partial<TemplateConfig> | null | undefined, legacyTheme?: string): TemplateConfig {
  const composant = config?.composant && TEMPLATES[config.composant] ? config.composant : "classique";
  const template = TEMPLATES[composant];
  const reglages = Object.fromEntries(template.settings.map((setting) => [setting.key, config?.reglages?.[setting.key] ?? setting.default]));
  if (!config?.composant && legacyTheme) reglages.theme = legacyTheme;
  return {
    composant,
    version: config?.version ?? 1,
    categorie: config?.categorie ?? "AUTRE",
    reglages,
    fonctions: config?.fonctions ?? template.features,
  };
}
