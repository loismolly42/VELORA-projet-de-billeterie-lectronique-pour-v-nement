"use client";

import { useEffect, useRef } from "react";
import { TicketQr } from "@/features/ticketing/components/ticket-qr";

/** QR code en grand, pour le présenter à l'entrée. */
export function QrZoom({ code, reference, label, closeLabel, onClose }: { code: string; reference: string; label: string; closeLabel: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={label} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg bg-pure-white p-gutter-lg text-center text-on-surface-light backdrop:bg-very-dark-purple/80">
      <TicketQr content={code} label={label} className="h-auto w-full" />
      <p className="py-gutter-sm font-mono text-mono-sm">{reference}</p>
      <button type="button" onClick={onClose} className="cursor-pointer rounded-full border border-outline-light px-gutter-md py-2 font-label text-label-md">{closeLabel}</button>
    </dialog>
  );
}
