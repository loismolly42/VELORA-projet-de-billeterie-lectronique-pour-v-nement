"use client";

import jsQR from "jsqr";
import { Camera, ImageUp, ScanQrCode } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

type Props = { t: Dictionary["agent"]; paused: boolean; disabled: boolean; onCode: (code: string, source: "camera" | "photo") => void };

function decode(canvas: HTMLCanvasElement, source: CanvasImageSource, width: number, height: number, max: number): string | null {
  const scale = Math.min(1, max / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !canvas.width || !canvas.height) return null;
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(image.data, image.width, image.height)?.data || null;
}

// Lecteur de QR code : caméra en direct, ou photo quand le direct n'est pas permis.
export function QrScanner({ t, paused, disabled, onCode }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const live = !!stream && !disabled;

  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);

  useEffect(() => {
    const element = video.current;
    if (!element || !stream) return;
    element.srcObject = stream;
    void element.play().catch(() => undefined);
  }, [stream]);

  useEffect(() => {
    if (!live || paused) return;
    const canvas = document.createElement("canvas");
    const timer = setInterval(() => {
      const element = video.current;
      if (!element || element.readyState < 2) return;
      const code = decode(canvas, element, element.videoWidth, element.videoHeight, 800);
      if (code) onCode(code, "camera");
    }, 250);
    return () => clearInterval(timer);
  }, [live, paused, onCode]);

  async function toggle() {
    setProblem(null);
    if (stream) return setStream(null);
    // Absent hors https (sauf sur localhost).
    if (!navigator.mediaDevices?.getUserMedia) return setProblem(t.insecure);
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }));
    } catch (error) {
      setProblem(error instanceof DOMException && error.name === "NotAllowedError" ? t.denied : t.noCamera);
    }
  }

  async function fromPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setProblem(null);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      // Plusieurs tailles : une grande photo se lit parfois mieux une fois réduite.
      let code: string | null = null;
      for (const max of [1200, 800, 500]) {
        code = decode(canvas, bitmap, bitmap.width, bitmap.height, max);
        if (code) break;
      }
      bitmap.close();
      if (code) onCode(code, "photo");
      else setProblem(t.unreadable);
    } catch {
      setProblem(t.unreadable);
    }
  }

  const corner = "absolute h-7 w-7 border-bright-violet";

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 className="font-headline text-headline-md">{t.scanTitle}</h2>
        <span className="rounded-full bg-surface-lavender px-3 py-1 font-label text-label-sm whitespace-nowrap text-on-surface-lavender">{live ? t.cameraOn : t.cameraOff}</span>
      </div>
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-gutter-md rounded-lg border border-outline-dark bg-surface-dark p-gutter-lg">
        <div className="relative flex h-56 w-56 flex-col items-center justify-center overflow-hidden rounded-md border border-outline-dark bg-surface-dark-elevated p-gutter-md">
          {live ? (
            <video ref={video} muted playsInline aria-label={t.cameraReading} className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <>
              <ScanQrCode size={44} className="mb-2 shrink-0 text-lavender" aria-hidden="true" />
              <p className="text-center font-body text-body-sm text-lavender">{t.cameraHint}</p>
            </>
          )}
          <span className={`${corner} top-3 left-3 border-t-4 border-l-4`} />
          <span className={`${corner} top-3 right-3 border-t-4 border-r-4`} />
          <span className={`${corner} bottom-3 left-3 border-b-4 border-l-4`} />
          <span className={`${corner} right-3 bottom-3 border-r-4 border-b-4`} />
          {live && !paused && <span className="scanline absolute inset-x-5 top-5 h-1 rounded-full bg-linear-to-r from-transparent via-bright-violet to-transparent" />}
        </div>
        {live && <p className="text-center font-body text-body-sm text-lavender">{t.cameraReading}</p>}
        <button type="button" onClick={() => void toggle()} disabled={disabled} className="inline-flex w-full cursor-pointer items-center justify-center gap-gutter-sm rounded-full bg-linear-to-r from-bright-violet to-primary-purple px-gutter-xl py-3.5 font-label text-label-lg text-pure-white shadow-md hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
          <Camera size={20} aria-hidden="true" /> {live ? t.disable : t.enable}
        </button>
        <label className={`inline-flex items-center gap-gutter-xs font-label text-label-md text-lavender focus-within:underline ${disabled ? "opacity-60" : "cursor-pointer hover:text-pure-white"}`}>
          <ImageUp size={16} aria-hidden="true" /> {t.photo}
          <input type="file" accept="image/*" capture="environment" disabled={disabled} onChange={(event) => void fromPhoto(event)} className="sr-only" />
        </label>
      </div>
      {problem && <p role="alert" className="rounded-base border border-error/40 bg-error/10 px-gutter-md py-3 font-body text-body-sm text-error">{problem}</p>}
    </div>
  );
}
