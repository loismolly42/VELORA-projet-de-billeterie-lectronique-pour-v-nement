import { qrMatrix } from "../qr";

export function TicketQr({ content, label, className }: { content: string; label: string; className?: string }) {
  const matrix = qrMatrix(content);
  const path = matrix.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg role="img" aria-label={label} viewBox={`-2 -2 ${matrix.length + 4} ${matrix.length + 4}`} className={`shrink-0 rounded-base bg-pure-white text-very-dark-purple ${className ?? ""}`} shapeRendering="crispEdges">
      <path d={path} fill="currentColor" />
    </svg>
  );
}
