import { Lock } from "lucide-react";
import Link from "next/link";
import { eventPath } from "@/components/organizer/event-shell";
import { card, fill, outlineButton } from "@/features/event-management/components/ui";
import type { Rights } from "@/features/event-management/types";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

/** Ce que le pack permet encore. Le serveur reste seul juge : ceci informe. */
export function RightsBanner({ rights, lang, t, eventId }: { rights: Rights; lang: Locale; t: Dictionary["organizer"]; eventId: string }) {
  const r = t.screens.rights;
  const packs = (
    <Link href={eventPath(lang, eventId, "orders")} className={`${outlineButton} shrink-0`}>{r.seePacks}</Link>
  );

  if (!rights.commande_payee) {
    return (
      <section role="status" className="flex flex-col gap-gutter-md rounded-lg border border-primary-purple/40 bg-surface-lavender p-gutter-lg sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-gutter-sm">
          <Lock size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-purple" />
          <div>
            <h2 className="font-title text-title-md">{r.lockedTitle}</h2>
            <p className="font-body text-body-sm text-muted-light">{r.lockedText}</p>
          </div>
        </div>
        {packs}
      </section>
    );
  }

  const { personnes_utilisees: used, quota_personnes: total, personnes_restantes: left } = rights;
  const rate = total ? Math.min(100, Math.round((used / total) * 100)) : 100;

  return (
    <section className={`${card} gap-gutter-sm!`}>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <span className="font-title text-title-md tabular-nums">{fill(r.quota, { used, total })}</span>
        <span className="font-label text-label-md tabular-nums text-vibrant-purple">{fill(r.left, { n: left })}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-lavender">
        <div className="h-full rounded-full bg-linear-to-r from-bright-violet to-primary-purple" style={{ width: `${rate}%` }} />
      </div>
      {left === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-muted-light">{r.full}</p>
          {packs}
        </div>
      )}
    </section>
  );
}
