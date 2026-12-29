import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { resolveConfig, TEMPLATES } from "../registry";
import { isImported, type ModelRecord } from "../types";

/** Informations affichées, déduites de la configuration enregistrée en base. */
export function modelInfo(model: ModelRecord, t: AdminTexts["models"]) {
  const category = model.configuration?.categorie ?? "AUTRE";
  const shared = {
    category,
    categoryLabel: t.categories[category as keyof typeof t.categories] ?? category,
    uses: model.invitations_count ?? 0,
  };

  if (isImported(model.configuration)) {
    const latest = model.derniere_version ?? null;
    const published = model.version_publiee ?? null;
    const shown = published ?? latest;
    const type = shown?.type ?? "INTERACTIVE";
    return {
      ...shared,
      imported: true as const,
      // Version importée mais pas encore publiée.
      pending: latest && latest.numero > (published?.numero ?? 0) ? latest : null,
      latest,
      published,
      config: resolveConfig(null),
      known: Boolean(latest),
      type,
      typeLabel: t.types[type],
      style: t.versions.imported,
      version: shown?.numero ?? 1,
    };
  }

  const config = resolveConfig(model.configuration);
  const known = Boolean(model.configuration?.composant && TEMPLATES[model.configuration.composant]);
  const template = TEMPLATES[config.composant];
  const theme = template.settings.find((s) => s.type === "select");
  const variant = theme?.type === "select" ? theme.options.find((o) => o.value === config.reglages[theme.key])?.label : undefined;
  return {
    ...shared,
    imported: false as const,
    pending: null,
    latest: null,
    published: null,
    config,
    known,
    type: template.type,
    typeLabel: t.types[template.type],
    style: known ? variant ?? template.label : t.unknown,
    version: config.version,
  };
}
