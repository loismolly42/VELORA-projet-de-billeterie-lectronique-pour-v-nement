import type { GuestInput } from "@/features/event-management/api";

function splitLine(line: string, separator: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (quoted && line[i + 1] === '"') { cell += '"'; i += 1; }
      else quoted = !quoted;
    } else if (char === separator && !quoted) {
      cells.push(cell.trim());
      cell = "";
    } else cell += char;
  }
  cells.push(cell.trim());
  return cells;
}

const normalise = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");

/** Excel en français enregistre souvent en Windows-1252 plutôt qu'en UTF-8. */
export async function readText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

/** Renvoie null si aucune colonne « nom » n'est trouvée. */
export function parseGuests(text: string): GuestInput[] | null {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return null;
  const separator = lines[0].split(";").length >= lines[0].split(",").length ? ";" : ",";
  const header = splitLine(lines[0], separator).map(normalise);
  const column = (...names: string[]) => header.findIndex((h) => names.includes(h));
  const nom = column("nom", "name", "nomcomplet");
  if (nom < 0) return null;
  const prenom = column("prenom", "firstname");
  const telephone = column("telephone", "tel", "phone", "whatsapp");
  const email = column("email", "mail", "courriel");

  return lines.slice(1).map((line) => {
    const cells = splitLine(line, separator);
    const at = (index: number) => (index >= 0 && cells[index] ? cells[index] : null);
    return { nom: at(nom) ?? "", prenom: at(prenom), telephone: at(telephone), email: at(email) };
  }).filter((guest) => guest.nom);
}
