"use client";

import { useEffect, useState } from "react";
import { fetchAll } from "@/features/event-management/api";
import type { Pack } from "@/features/event-management/types";
import type { Locale } from "@/i18n/config";
import { adminTexts } from "@/i18n/dictionaries/admin";

/** Packs qui ouvrent ce modèle aux organisateurs. */
export function PackPicker({ lang, value, onChange }: { lang: Locale; value: number[]; onChange: (ids: number[]) => void }) {
  const t = adminTexts(lang).packAccess;
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchAll<Pack>("/packs").then(setPacks, () => setFailed(true));
  }, []);

  return (
    <fieldset className="flex flex-col gap-gutter-xs">
      <legend className="mb-1 block font-label text-label-sm text-muted-light">{t.label}</legend>
      {failed && <p role="alert" className="font-body text-body-sm text-error">{t.error}</p>}
      {packs?.length === 0 && <p className="font-body text-body-sm text-muted-light">{t.empty}</p>}
      <div className="flex flex-wrap gap-gutter-md">
        {packs?.map((pack) => (
          <label key={pack.id} className="flex items-center gap-gutter-xs font-body text-body-sm">
            <input type="checkbox" checked={value.includes(pack.id)} onChange={(e) => onChange(e.target.checked ? [...value, pack.id] : value.filter((id) => id !== pack.id))} className="h-4 w-4 accent-vibrant-purple" />
            {pack.nom}
          </label>
        ))}
      </div>
      <p className="font-body text-body-sm text-muted-light">{t.hint}</p>
    </fieldset>
  );
}
