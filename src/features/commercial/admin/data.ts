import { useCallback, useEffect, useState } from "react";
import { fetchAll } from "@/features/event-management/api";

/** Chargement d'un écran commercial : données, erreur et rechargement. */
export function useCommerce<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const reload = useCallback(
    () => load().then((result) => { setData(result); setFailed(false); }, () => setFailed(true)),
    [load],
  );
  useEffect(() => { void reload(); }, [reload]);
  return { data, failed, reload };
}

export type Payment = { id: number; commande_id: number | null; montant: string; methode: string; reference_transaction: string | null; statut: string };
export type Account = { id: number; nom: string; prenom: string | null; email: string };

export const fetchPayments = () => fetchAll<Payment>("/paiements");
export const accountName = (account?: Account) => (account ? [account.prenom, account.nom].filter(Boolean).join(" ") : "—");

export const money = (value: number | string, lang: string, currency = "XAF") =>
  new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(value));
