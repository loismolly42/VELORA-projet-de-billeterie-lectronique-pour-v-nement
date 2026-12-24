"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseResult, readResultRaw } from "../result";
import type { AccessRequestResult } from "../types";

const subscribe = () => () => {};

// Lit le résultat de l'envoi (sessionStorage) sans provoquer de décalage à l'hydratation.
function useSubmissionResult(): AccessRequestResult | null {
  const raw = useSyncExternalStore(subscribe, readResultRaw, () => null);
  return useMemo(() => parseResult(raw), [raw]);
}

// Référence du dossier : affichée uniquement si l'API en a renvoyé une.
export function ConfirmationReference({ label }: { label: string }) {
  const result = useSubmissionResult();
  if (!result?.reference) return null;

  return (
    <div className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-light bg-surface-lavender px-gutter-md py-1.5 text-primary-purple">
      <span className="font-mono text-mono-sm">
        {label} {result.reference}
      </span>
    </div>
  );
}

export function ConfirmationSnapshot({ t }: { t: Dictionary["confirmation"]["snapshot"] }) {
  const result = useSubmissionResult();

  return (
    <div className="grid grid-cols-1 gap-gutter-md rounded-md border border-outline-light bg-surface-lavender/50 p-gutter-md sm:grid-cols-3 sm:p-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-muted-light">{t.event}</span>
        <span className="font-title text-title-md text-on-surface-light">
          {result?.eventName || t.defaultEvent}
        </span>
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-muted-light">{t.requester}</span>
        <span className="font-title text-title-md text-on-surface-light">
          {result?.clientName || t.defaultRequester}
        </span>
      </div>
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-muted-light">{t.status}</span>
        <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-primary-purple">
          <span className="h-2 w-2 rounded-full bg-vibrant-purple" />
          <span>{t.inReview}</span>
        </span>
      </div>
    </div>
  );
}
