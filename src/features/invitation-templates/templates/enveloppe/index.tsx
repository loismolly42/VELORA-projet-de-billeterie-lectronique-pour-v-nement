"use client";

import { CalendarPlus, CircleCheck, CircleX, Gem, Mail, Map } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { templateTexts } from "@/i18n/dictionaries/invitation-templates";
import { downloadCalendar, initials, mapUrl } from "../../data";
import { QrZoom } from "../../qr-zoom";
import type { Rsvp, TemplateProps } from "../../types";
import { EnvelopeCard } from "./card";
import "./enveloppe.css";

// Durées alignées sur les animations de enveloppe.css : sceau, rabat, carte.
const OPENING_MS = 2100;

function Sprig({ side }: { side: "left" | "right" }) {
  return (
    <svg className={`ve-sprig ve-sprig-${side}`} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 42C16 34 28 24 40 8" />
      {[[13, 34, -20], [18, 38, 70], [21, 26, -20], [27, 30, 70], [29, 18, -20], [35, 21, 70]].map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="2.4" ry="5.5" transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </svg>
  );
}

export default function Envelope({ data, lang, settings, features, rsvp, onRespond }: TemplateProps) {
  const t = templateTexts(lang).guest;
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const [zoom, setZoom] = useState(false);
  const [preview, setPreview] = useState<Rsvp | null>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const [a, b] = initials(data);
  const answer = onRespond ? rsvp : preview;
  const closed = data.statutEvenement === "TERMINEE" || data.statutEvenement === "ANNULEE";

  useEffect(() => {
    if (phase !== "opening") return;
    const timer = setTimeout(() => setPhase("open"), OPENING_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  function open() {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(still ? "open" : "opening");
  }

  async function respond(value: Rsvp) {
    if (!onRespond) return setPreview(value);
    setSending(true);
    setFailed(false);
    try {
      await onRespond(value);
    } catch {
      setFailed(true);
    }
    setSending(false);
  }

  const colors = {
    "--ve-ink": settings.encre,
    "--ve-accent": settings.accent,
    "--ve-paper": settings.fond,
  } as CSSProperties;

  const warning = data.statutEvenement === "ANNULEE" ? t.cancelled
    : data.statutBillet === "UTILISE" ? t.used
      : data.statutBillet !== "VALIDE" ? t.invalid : null;

  return (
    <div ref={top} className="ve-root" style={colors}>
      <header className="ve-bar">
        <span className="ve-brand"><Gem size={14} aria-hidden="true" /> VELORA</span>
        <span className="ve-ref">{data.reference}</span>
      </header>

      <main className="ve-stage">
        {phase !== "open" ? (
          <section className={`ve-closed ${phase === "opening" ? "ve-opening" : ""}`}>
            <p className="ve-eyebrow">{t.eyebrow}</p>
            <h1 className="ve-heading">{t.title}</h1>
            {data.invite && <p className="ve-for">{t.for} <strong>{data.invite}</strong></p>}

            <div className="ve-envelope">
              <div className="ve-letter" aria-hidden="true"><span>{data.celebres || data.titre}</span></div>
              <div className="ve-back" aria-hidden="true" />
              <div className="ve-front" aria-hidden="true" />
              <div className="ve-flap" aria-hidden="true" />
              <div className="ve-seal" aria-hidden="true">
                {["left", "right"].map((half) => (
                  <span key={half} className={`ve-seal-half ve-seal-${half}`}>
                    <span>{a}{b && <><em>&amp;</em>{b}</>}</span>
                  </span>
                ))}
              </div>
              <Sprig side="left" />
              <Sprig side="right" />
              <div className="ve-actions-closed">
                {data.invite && <span className="ve-signature">{data.invite}</span>}
                <button type="button" onClick={open} disabled={phase === "opening"} className="ve-button ve-primary">
                  {t.open} <Mail size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
            {phase === "opening" && <button type="button" onClick={() => setPhase("open")} className="ve-link">{t.skip}</button>}
          </section>
        ) : (
          <div className="ve-reveal">
            {warning && <p role="status" className="ve-warning">{warning}</p>}
            <EnvelopeCard data={data} lang={lang} onEnlarge={() => setZoom(true)}>
              <div className="ve-buttons">
                {features.includes("rsvp") && !closed && (
                  <>
                    <button type="button" disabled={sending} aria-pressed={answer === "CONFIRME"} onClick={() => void respond("CONFIRME")} className="ve-button ve-primary">
                      <CircleCheck size={14} aria-hidden="true" /> {t.confirm}
                    </button>
                    <button type="button" disabled={sending} aria-pressed={answer === "DECLINE"} onClick={() => void respond("DECLINE")} className="ve-button">
                      <CircleX size={14} aria-hidden="true" /> {t.decline}
                    </button>
                  </>
                )}
                {features.includes("calendrier") && (
                  <button type="button" onClick={() => downloadCalendar(data)} className="ve-button"><CalendarPlus size={14} aria-hidden="true" /> {t.calendar}</button>
                )}
                {features.includes("lieu") && (
                  <a href={mapUrl(data)} target="_blank" rel="noopener noreferrer" className="ve-button"><Map size={14} aria-hidden="true" /> {t.map}</a>
                )}
              </div>
              <p role="status" className="ve-status">
                {failed ? t.failed : answer === "CONFIRME" ? t.confirmed : answer === "DECLINE" ? t.declined : closed && features.includes("rsvp") ? t.closed : ""}
              </p>
              {!onRespond && features.includes("rsvp") && <p className="ve-small">{t.previewNote}</p>}
              <button type="button" onClick={() => { setPhase("closed"); top.current?.scrollIntoView(); }} className="ve-link">{t.again}</button>
            </EnvelopeCard>
          </div>
        )}
      </main>

      <footer className="ve-bar ve-foot">
        <span>{t.signature}</span>
        <span>{data.adresse}</span>
      </footer>
      {zoom && <QrZoom code={data.code} reference={data.reference} label={t.qr} closeLabel={t.close} onClose={() => setZoom(false)} />}
    </div>
  );
}
