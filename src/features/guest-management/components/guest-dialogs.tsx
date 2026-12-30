"use client";

import { Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { gradientButton } from "@/components/organizer/shell-frame";
import { createGuest, issueTicket, updateGuest, updateInvitation, type GuestInput } from "@/features/event-management/api";
import { fill, Field, input, Modal, smallButton } from "@/features/event-management/components/ui";
import { DEFAULT_PLACES, guestName, TICKET_TYPES, type GuestRow } from "@/features/event-management/tickets";
import type { Guest, TicketDesign } from "@/features/event-management/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { parseApiError } from "@/lib/api/errors";
import { parseGuests, readText } from "../csv";

type Common = { t: Dictionary["organizer"]; eventId: number; onClose: () => void; onDone: (message: string, failed?: number) => void };

const errorText = "rounded-base border border-error/40 bg-error/10 px-gutter-md py-2 font-body text-body-sm text-error";

/** Ajout d'un invité, ou modification si `row` est fourni. */
export function GuestForm({ t, eventId, onClose, onDone, row, design, modelId, locked }: Common & { row?: GuestRow; design: TicketDesign; modelId?: number; locked?: boolean }) {
  const s = t.screens;
  const f = s.invitations.form;
  const initialName = row ? guestName(row.guest) : "";
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(row?.guest.telephone ?? "");
  const [email, setEmail] = useState(row?.guest.email ?? "");
  const [type, setType] = useState<string>(locked ? "" : "STANDARD");
  const [places, setPlaces] = useState(row?.places ?? 1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Évite de créer l'invité deux fois si seule la génération du billet échoue.
  const [createdId, setCreatedId] = useState<number | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError(f.nameRequired);
    setBusy(true);
    setError(null);
    const contact = { telephone: phone.trim() || null, email: email.trim() || null };
    try {
      if (row) {
        // Le prénom séparé n'est fusionné que si le nom a réellement été modifié.
        const rename = name.trim() === initialName ? {} : { nom: name.trim(), prenom: null };
        await updateGuest(row.guest.id, { ...contact, ...rename });
        if (row.invitation && places !== row.places) {
          await updateInvitation(row.invitation.id, { personnalisation: { ...row.invitation.personnalisation, places } });
        }
        onDone(s.invitations.updated);
      } else {
        const id = createdId ?? (await createGuest(eventId, { nom: name.trim(), ...contact })).id;
        setCreatedId(id);
        if (type) await issueTicket(eventId, id, type, { ...design, places }, modelId);
        onDone(s.invitations.added);
      }
    } catch (cause) {
      const { fieldErrors } = parseApiError(cause);
      setError(Object.values(fieldErrors)[0]?.[0] ?? s.common.error);
      setBusy(false);
    }
  }

  return (
    <Modal title={row ? f.editTitle : f.addTitle} closeLabel={s.common.close} onClose={createdId ? () => onDone(s.invitations.added) : onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-gutter-md">
        {error && <p role="alert" className={errorText}>{error}</p>}
        <Field label={f.name}><input value={name} onChange={(e) => setName(e.target.value)} maxLength={255} className={input} /></Field>
        <Field label={f.phone}><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+237 6XX XX XX XX" maxLength={255} className={input} /></Field>
        <Field label={f.email}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} className={input} /></Field>
        <div className="grid grid-cols-2 gap-gutter-md">
          {!row && (
            <Field label={f.type}>
              <select value={type} onChange={(e) => { setType(e.target.value); setPlaces(DEFAULT_PLACES[e.target.value] ?? 1); }} className={input}>
                {TICKET_TYPES.map((code) => <option key={code} value={code} disabled={locked}>{s.common.types[code]}</option>)}
                <option value="">{f.noTicket}</option>
              </select>
            </Field>
          )}
          {(row ? Boolean(row.invitation) : Boolean(type)) && (
            <Field label={f.places}>
              <input type="number" min={1} max={20} value={places} onChange={(e) => setPlaces(Math.min(20, Math.max(1, Number(e.target.value) || 1)))} className={input} />
            </Field>
          )}
        </div>
        <div className="flex justify-end gap-gutter-sm">
          <button type="button" onClick={onClose} className={smallButton}>{s.common.cancel}</button>
          <button type="submit" disabled={busy} className={gradientButton}>{busy ? s.common.saving : row ? f.update : f.add}</button>
        </div>
      </form>
    </Modal>
  );
}

const contactKeys = (guest: { telephone: string | null; email: string | null }) =>
  [guest.telephone?.replace(/\D/g, ""), guest.email?.toLowerCase()].filter(Boolean) as string[];

export function ImportDialog({ t, eventId, onClose, onDone, existing }: Common & { existing: Guest[] }) {
  const s = t.screens;
  const m = s.invitations.importer;
  const [found, setFound] = useState<GuestInput[] | null>(null);
  const [duplicates, setDuplicates] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);
  const busy = done !== null;

  async function choose(file?: File) {
    if (!file) return;
    const parsed = parseGuests(await readText(file));
    if (!parsed) { setFound(null); return setError(m.invalid); }
    setError(null);
    // Doublon : même téléphone ou même e-mail qu'un invité existant ou qu'une ligne précédente.
    const seen = new Set(existing.flatMap(contactKeys));
    const fresh = parsed.filter((guest) => {
      const keys = contactKeys(guest);
      if (keys.some((key) => seen.has(key))) return false;
      keys.forEach((key) => seen.add(key));
      return true;
    });
    setFound(fresh);
    setDuplicates(parsed.length - fresh.length);
  }

  async function run() {
    if (!found) return;
    let failed = 0;
    setDone(0);
    for (const [index, guest] of found.entries()) {
      try { await createGuest(eventId, guest); } catch { failed += 1; }
      setDone(index + 1);
    }
    onDone(fill(failed ? m.partial : m.done, { n: found.length - failed, failed }), failed);
  }

  return (
    <Modal title={m.title} closeLabel={s.common.close} onClose={busy ? () => undefined : onClose}>
      <p className="font-body text-body-sm text-muted-light">{m.help}</p>
      <a href={`data:text/csv;charset=utf-8,${encodeURIComponent("\uFEFFnom;prenom;telephone;email\r\n")}`} download="modele-invites.csv" className="inline-flex items-center gap-gutter-xs self-start font-label text-label-md text-vibrant-purple">
        <Download size={16} aria-hidden="true" /> {m.model}
      </a>
      <input type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => void choose(e.target.files?.[0])} className={input} />
      {error && <p role="alert" className={errorText}>{error}</p>}
      {found && (
        <p role="status" className="font-label text-label-md">
          {fill(m.detected, { n: found.length })}{duplicates > 0 && ` • ${fill(m.duplicates, { n: duplicates })}`}
        </p>
      )}
      <div className="flex justify-end gap-gutter-sm">
        <button type="button" onClick={onClose} disabled={busy} className={smallButton}>{s.common.cancel}</button>
        <button type="button" onClick={() => void run()} disabled={busy || !found?.length} className={gradientButton}>
          {busy ? fill(m.progress, { done: done ?? 0, total: found?.length ?? 0 }) : m.confirm}
        </button>
      </div>
    </Modal>
  );
}
