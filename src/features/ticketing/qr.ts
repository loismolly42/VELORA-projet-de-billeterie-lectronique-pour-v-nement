import qrcode from "qrcode-generator";

/** Modules du QR code : true = case noire. Le contenu est le code unique du billet. */
export function qrMatrix(content: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(content);
  qr.make();
  const size = qr.getModuleCount();
  return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, col) => qr.isDark(row, col)));
}

export type TicketImage = {
  title: string;
  message: string;
  date: string;
  venue: string;
  guest: string;
  code: string;
  content: string;
  background: string;
};

function wrap(context: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, height: number): number {
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > width) {
      context.fillText(line, x, y);
      y += height;
      line = word;
    } else line = next;
  }
  if (line) {
    context.fillText(line, x, y);
    y += height;
  }
  return y;
}

/** Image PNG du billet, à envoyer à l'invité. */
export async function downloadTicket(ticket: TicketImage): Promise<void> {
  const photo = new window.Image();
  photo.src = ticket.background;
  await photo.decode().catch(() => undefined);

  const canvas = document.createElement("canvas");
  canvas.width = 720;
  canvas.height = 1280;
  const context = canvas.getContext("2d");
  if (!context) return;

  context.fillStyle = "#160B25";
  context.fillRect(0, 0, 720, 1280);
  if (photo.naturalWidth) {
    const scale = Math.max(640 / photo.naturalWidth, 360 / photo.naturalHeight);
    const w = 640 / scale;
    const h = 360 / scale;
    context.drawImage(photo, (photo.naturalWidth - w) / 2, (photo.naturalHeight - h) / 2, w, h, 40, 40, 640, 360);
  }

  context.textAlign = "center";
  context.fillStyle = "#FFFFFF";
  context.font = "600 46px Georgia, serif";
  let y = wrap(context, ticket.title, 360, 480, 620, 56);
  context.fillStyle = "#C4B5FD";
  context.font = "26px Arial, sans-serif";
  y = wrap(context, ticket.message, 360, y + 10, 600, 36);
  context.fillStyle = "#FFFFFF";
  y = wrap(context, ticket.date, 360, y + 24, 620, 36);
  context.fillStyle = "#C4B5FD";
  y = wrap(context, ticket.venue, 360, y, 620, 36);

  const matrix = qrMatrix(ticket.content);
  const cell = Math.floor(320 / matrix.length);
  const side = cell * matrix.length;
  const top = Math.min(Math.max(y + 30, 760), 800);
  context.fillStyle = "#FFFFFF";
  context.fillRect(360 - side / 2 - 24, top, side + 48, side + 48);
  context.fillStyle = "#160B25";
  matrix.forEach((row, r) => row.forEach((dark, c) => {
    if (dark) context.fillRect(360 - side / 2 + c * cell, top + 24 + r * cell, cell, cell);
  }));

  context.fillStyle = "#FFFFFF";
  context.font = "600 32px Arial, sans-serif";
  wrap(context, ticket.guest, 360, top + side + 100, 640, 40);
  context.fillStyle = "#C4B5FD";
  context.font = "24px monospace";
  context.fillText(ticket.code, 360, 1250);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${ticket.code}.png`;
  link.click();
}
