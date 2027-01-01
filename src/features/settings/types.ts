// Coordonnées et conditions de vente publiées (GET /public/parametres).
export type PublicSettings = {
  contact_email: string | null;
  contact_telephone: string | null;
  adresse: string | null;
  description: string | null;
  conditions_vente: string | null;
  conditions_mises_a_jour_le: string | null;
};
