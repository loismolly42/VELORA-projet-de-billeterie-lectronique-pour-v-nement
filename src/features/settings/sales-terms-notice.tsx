"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import { withLocale, type Locale } from "@/i18n/config";
import type { PublicSettings } from "./types";

export type SalesTermsTexts = { read: string; newTab: string; empty: string; loading: string; error: string; retry: string };

/** Conditions de vente consultables avant de confirmer une commande. */
export function SalesTermsNotice({ lang, t }: { lang: Locale; t: SalesTermsTexts }) {
  const [state, setState] = useState<{ text: string | null } | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    apiClient.get<{ data: PublicSettings }>("/public/parametres").then(
      (response) => live && setState({ text: response.data.data.conditions_vente }),
      () => live && setState("error"),
    );
    return () => { live = false; };
  }, [attempt]);

  if (state === "loading") return <p className="font-body text-body-sm text-muted-light">{t.loading}</p>;
  if (state === "error") {
    return (
      <p role="alert" className="font-body text-body-sm text-error">
        {t.error}{" "}
        <button type="button" onClick={() => { setState("loading"); setAttempt((n) => n + 1); }} className="cursor-pointer underline">{t.retry}</button>
      </p>
    );
  }
  if (!state.text) return <p className="font-body text-body-sm text-muted-light">{t.empty}</p>;

  return (
    <details className="rounded-base border border-outline-light bg-surface-lavender/30 px-gutter-sm py-gutter-xs">
      <summary className="cursor-pointer font-label text-label-md text-primary">{t.read}</summary>
      <div tabIndex={0} className="mt-gutter-xs max-h-48 overflow-y-auto font-body text-body-sm break-words whitespace-pre-line">{state.text}</div>
      <a href={withLocale(lang, "/conditions-de-vente")} target="_blank" rel="noopener" className="mt-gutter-xs inline-block font-label text-label-sm text-primary underline">{t.newTab}</a>
    </details>
  );
}
