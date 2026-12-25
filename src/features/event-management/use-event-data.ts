"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { routes } from "@/config";
import { withLocale, type Locale } from "@/i18n/config";
import { parseApiError } from "@/lib/api/errors";
import { getEntries, getEventDashboard } from "./api";
import type { EventDashboardData } from "./types";

export type EventDataState = {
  data: EventDashboardData | null;
  error: "load" | "missing" | null;
  /** Recharge tout l'événement. */
  reload: () => Promise<void>;
  /** Recharge seulement les billets et le journal des scans. */
  refreshEntries: () => Promise<void>;
};

export function useEventData(id: string, lang: Locale): EventDataState {
  const router = useRouter();
  const [data, setData] = useState<EventDashboardData | null>(null);
  const [error, setError] = useState<EventDataState["error"]>(null);

  const fail = useCallback(
    (cause: unknown) => {
      const { status } = parseApiError(cause);
      if (status === 401) router.replace(withLocale(lang, routes.login));
      else setError(status === 403 || status === 404 ? "missing" : "load");
    },
    [lang, router],
  );

  const reload = useCallback(
    () => getEventDashboard(id).then((result) => { setData(result); setError(null); }, fail),
    [id, fail],
  );

  const eventId = data?.event.id;
  const refreshEntries = useCallback(async () => {
    if (!eventId) return;
    await getEntries(eventId).then(
      (entries) => { setData((current) => current && { ...current, ...entries }); setError(null); },
      fail,
    );
  }, [eventId, fail]);

  useEffect(() => { void reload(); }, [reload]);

  return { data, error, reload, refreshEntries };
}
