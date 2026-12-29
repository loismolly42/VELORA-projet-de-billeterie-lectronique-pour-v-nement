"use client";

import { QrCode } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { qrMatrix } from "@/features/ticketing/qr";
import type { Locale } from "@/i18n/config";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { downloadCalendar, formatWhen, mapUrl } from "../data";
import { QrZoom } from "../qr-zoom";
import { fileUrl, type ImportedVersion, type InvitationData, type Rsvp } from "../types";

// Hôte d'un modèle importé (protocole 1, voir docs/FORMAT_MODELES.md du backend).
// Le modèle tourne dans un cadre isolé : il reçoit les données du billet par
// message et demande des actions, que VELORA vérifie puis exécute lui-même.
// Le bouton QR code est dessiné ici, hors du cadre : le modèle ne peut pas le modifier.

type Props = {
  version: ImportedVersion;
  data: InvitationData;
  ticketType: string;
  lang: Locale;
  rsvp: Rsvp | null;
  /** Absent en aperçu : la réponse n'est alors pas enregistrée. */
  onRespond?: (answer: Rsvp) => Promise<void>;
  className?: string;
};

function qrDataUrl(content: string): string {
  const matrix = qrMatrix(content);
  const path = matrix.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${matrix.length + 4} ${matrix.length + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M-2 -2h${matrix.length + 4}v${matrix.length + 4}h-${matrix.length + 4}z"/><path fill="#160B25" d="${path}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function ImportedExperience({ version, data, ticketType, lang, rsvp, onRespond, className }: Props) {
  const t = templateTexts(lang).guest;
  const frame = useRef<HTMLIFrameElement>(null);
  const [zoom, setZoom] = useState(false);
  const [previewAnswer, setPreviewAnswer] = useState<Rsvp | null>(null);
  const [failed, setFailed] = useState(false);
  const [silent, setSilent] = useState(false);
  const answer = onRespond ? rsvp : previewAnswer;
  const closed = data.statutEvenement === "TERMINEE" || data.statutEvenement === "ANNULEE";
  const features = version.fonctions.filter((name) => name !== "rsvp" || !closed);
  const source = fileUrl(version, version.entree);

  // Dernières valeurs, lues par l'écouteur sans recharger le cadre.
  const latest = useRef({ data, ticketType, answer, features, onRespond, lang });
  useEffect(() => { latest.current = { data, ticketType, answer, features, onRespond, lang }; });

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let ready = false;
    // L'origine du cadre isolé est opaque : la source du message fait foi.
    const send = (message: object) => element.contentWindow?.postMessage({ velora: 1, ...message }, "*");

    async function onMessage(event: MessageEvent) {
      const message = event.data as { velora?: number; type?: string; action?: string; valeur?: unknown } | null;
      if (event.source !== element!.contentWindow || message?.velora !== 1) return;
      const { data, ticketType, answer, features, onRespond, lang } = latest.current;

      if (message.type === "pret") {
        ready = true;
        setSilent(false);
        const when = formatWhen(data, lang);
        send({
          type: "donnees",
          donnees: {
            apercu: !onRespond,
            evenement: {
              titre: data.titre, celebres: data.celebres, message: data.message, type: data.eventType,
              date: when.date, heure: when.time, dateDebut: data.dateDebut, lieu: data.lieu, adresse: data.adresse,
            },
            invite: { nom: data.invite, places: data.places, typeBillet: ticketType },
            billet: { reference: data.reference, statut: data.statutBillet, qr: qrDataUrl(data.code) },
            reponse: answer,
            fonctions: features,
          },
        });
        return;
      }

      if (message.type !== "action") return;
      // Une action n'est suivie que si l'invité vient de toucher l'écran :
      // le modèle ne peut pas répondre à sa place.
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      if (message.action === "qr") return setZoom(true);
      if (!features.includes(message.action ?? "")) return;
      if (message.action === "calendrier") downloadCalendar(data);
      if (message.action === "lieu") window.open(mapUrl(data), "_blank", "noopener,noreferrer");
      if (message.action === "rsvp" && (message.valeur === "CONFIRME" || message.valeur === "DECLINE")) {
        setFailed(false);
        try {
          if (onRespond) await onRespond(message.valeur);
          else setPreviewAnswer(message.valeur);
          send({ type: "reponse", valeur: message.valeur });
        } catch {
          setFailed(true);
          send({ type: "reponse", valeur: answer });
        }
      }
    }

    window.addEventListener("message", onMessage);
    // Chargé seulement une fois l'écouteur en place, sinon le premier message se perd.
    element.src = source;
    const timer = setTimeout(() => setSilent(!ready), 8000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [source]);

  const ticketNote = data.statutEvenement === "ANNULEE" ? t.cancelled
    : data.statutBillet === "UTILISE" ? t.used
    : data.statutBillet !== "VALIDE" ? t.invalid : "";

  return (
    <div className={`flex flex-col bg-surface-dark text-pure-white ${className ?? "h-dvh w-full"}`}>
      {ticketNote && <p role="status" className="px-gutter-md py-2 text-center font-body text-body-sm text-lavender">{ticketNote}</p>}
      <iframe ref={frame} title={data.titre} sandbox="allow-scripts" referrerPolicy="no-referrer" className="min-h-0 w-full flex-1 border-0 bg-very-dark-purple" />
      <div className="flex flex-col items-center gap-1 border-t border-pure-white/15 px-gutter-md py-2">
        <button type="button" onClick={() => setZoom(true)} className="inline-flex cursor-pointer items-center gap-gutter-xs rounded-full bg-primary-purple px-gutter-lg py-2.5 font-label text-label-md text-pure-white">
          <QrCode size={18} aria-hidden="true" /> {t.showQr}
        </button>
        <p role="status" className="text-center font-body text-body-sm text-lavender empty:hidden">
          {failed ? t.failed : silent && !onRespond ? t.noBridge : ""}
        </p>
      </div>
      {zoom && <QrZoom code={data.code} reference={data.reference} label={t.qr} closeLabel={t.close} onClose={() => setZoom(false)} />}
    </div>
  );
}
