"use client";

import { useState } from "react";
import type { TicketDesign } from "@/features/event-management/types";
import { apiClient } from "@/lib/api/client";
import type { Locale } from "@/i18n/config";
import { buildData } from "./data";
import { Experience } from "./experience";
import { ImportedExperience } from "./imported/imported-experience";
import type { ImportedVersion, Rsvp, TemplateConfig } from "./types";

export type PublicInvitation = {
  evenement: { nom: string; type_evenement: string; date_debut: string; date_fin: string | null; lieu: string; adresse: string | null; statut: string };
  invite: { nom: string; prenom: string | null } | null;
  billet: { code_unique: string; type_billet: string; statut: string };
  personnalisation: (Partial<TicketDesign> & { places?: number }) | null;
  configuration: TemplateConfig | null;
  reponse_rsvp: Rsvp | null;
  /** Modèle importé : version figée à la génération du billet. */
  modele_importe?: ImportedVersion | null;
};

export function GuestInvitation({ token, lang, invitation }: { token: string; lang: Locale; invitation: PublicInvitation }) {
  const [rsvp, setRsvp] = useState(invitation.reponse_rsvp);
  const design: Partial<TicketDesign> & { places?: number } = invitation.personnalisation ?? {};
  const guest = invitation.invite ? [invitation.invite.prenom, invitation.invite.nom].filter(Boolean).join(" ") : "";
  const data = buildData(invitation.evenement, design, guest, invitation.billet.code_unique, invitation.billet.statut);

  async function respond(answer: Rsvp) {
    await apiClient.post(`/public/invitations/${token}/reponse`, { reponse: answer });
    setRsvp(answer);
  }

  if (invitation.modele_importe) {
    return (
      <main className="flex flex-1">
        <ImportedExperience version={invitation.modele_importe} data={data} ticketType={invitation.billet.type_billet} lang={lang} rsvp={rsvp} onRespond={respond} />
      </main>
    );
  }

  return (
    <Experience
      config={invitation.configuration}
      legacyTheme={design.theme}
      data={data}
      lang={lang}
      rsvp={rsvp}
      onRespond={respond}
    />
  );
}
