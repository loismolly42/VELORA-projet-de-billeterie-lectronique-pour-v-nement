"use client";

import { QrCode } from "lucide-react";
import { useState } from "react";
import { gradientButton } from "@/components/organizer/shell-frame";
import { issueTicket } from "@/features/event-management/api";
import { fill, Field, input, Modal, smallButton } from "@/features/event-management/components/ui";
import { DEFAULT_PLACES, TICKET_TYPES } from "@/features/event-management/tickets";
import type { Guest, TicketDesign } from "@/features/event-management/types";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = {
  t: Dictionary["organizer"];
  eventId: number;
  /** Invités sans billet à traiter. */
  guests: Guest[];
  design: TicketDesign;
  model?: { id: number; nom: string };
  onClose: () => void;
  onDone: (message: string, failed: number) => void;
};

export function GenerateDialog({ t, eventId, guests, design, model, onClose, onDone }: Props) {
  const m = t.screens.tickets.modal;
  const c = t.screens.common;
  const [type, setType] = useState<string>("STANDARD");
  const [done, setDone] = useState<number | null>(null);
  const busy = done !== null;

  async function run() {
    let failed = 0;
    setDone(0);
    // Un par un : en cas de coupure, les billets déjà créés restent cohérents.
    for (const [index, guest] of guests.entries()) {
      try {
        await issueTicket(eventId, guest.id, type, { ...design, places: DEFAULT_PLACES[type] }, model?.id);
      } catch {
        failed += 1;
      }
      setDone(index + 1);
    }
    onDone(fill(failed ? m.partial : m.done, { n: guests.length - failed, failed }), failed);
  }

  return (
    <Modal title={m.title} closeLabel={c.close} onClose={busy ? () => undefined : onClose}>
      {guests.length === 0 ? (
        <p className="font-body text-body-md">{m.nothing}</p>
      ) : (
        <>
          <div className="flex items-start gap-gutter-sm rounded-base border border-outline-light bg-surface-lavender/50 p-gutter-md">
            <QrCode size={22} className="shrink-0 text-primary-purple" aria-hidden="true" />
            <p className="font-body text-body-md">{fill(m.text, { n: guests.length, model: model?.nom ?? t.screens.tickets.themes[design.theme] })}</p>
          </div>
          <Field label={m.type}>
            <select value={type} onChange={(e) => setType(e.target.value)} disabled={busy} className={input}>
              {TICKET_TYPES.map((code) => <option key={code} value={code}>{c.types[code]}</option>)}
            </select>
          </Field>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button type="button" onClick={onClose} disabled={busy} className={smallButton}>{c.cancel}</button>
            <button type="button" onClick={() => void run()} disabled={busy} className={gradientButton}>
              {busy ? fill(m.progress, { done: done ?? 0, total: guests.length }) : m.confirm}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
