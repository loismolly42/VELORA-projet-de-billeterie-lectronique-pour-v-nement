import { Mail, MapPin, Phone } from "lucide-react";
import type { PublicInfoTexts } from "@/i18n/dictionaries/public-info";
import { getPublicSettings } from "./server";

/** Coordonnées saisies dans l'administration ; seuls les champs renseignés sont affichés. */
export async function ContactList({ t, tone }: { t: PublicInfoTexts; tone: "dark" | "light" }) {
  const settings = await getPublicSettings();
  const text = tone === "dark" ? "text-lavender" : "text-on-surface-light";
  const icon = `shrink-0 ${tone === "dark" ? "text-bright-violet" : "text-vibrant-purple"}`;
  const lines = [
    { key: "email", icon: Mail, value: settings?.contact_email, href: `mailto:${settings?.contact_email}` },
    { key: "phone", icon: Phone, value: settings?.contact_telephone, href: `tel:${settings?.contact_telephone?.replace(/[^+\d]/g, "")}` },
    { key: "address", icon: MapPin, value: settings?.adresse, href: null },
  ].filter((line) => line.value);

  if (!lines.length) {
    return <p className={`font-body text-body-sm ${text}`}>{settings ? t.noContact : t.unavailable}</p>;
  }

  return (
    <ul className="flex flex-col gap-gutter-xs">
      {lines.map(({ key, icon: Icon, value, href }) => (
        <li key={key} className={`flex items-start gap-gutter-sm font-body text-body-sm ${text}`}>
          <Icon size={18} className={icon} aria-hidden="true" />
          {href ? <a href={href} className="min-w-0 break-all hover:underline">{value}</a> : <span className="min-w-0 break-words whitespace-pre-line">{value}</span>}
        </li>
      ))}
    </ul>
  );
}
