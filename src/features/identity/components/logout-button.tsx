"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { withLocale, type Locale } from "@/i18n/config";
import { logout } from "../api";

// Bouton provisoire de déconnexion, en attendant les maquettes des espaces.
export function LogoutButton({
    lang,
    label,
    pendingLabel,
}: {
    lang: Locale;
    label: string;
    pendingLabel: string;
}) {
    const router = useRouter();
    const [pending, setPending] = useState(false);

    async function handleClick() {
        setPending(true);
        try {
            await logout();
        } finally {
            router.replace(withLocale(lang, "/connexion"));
        }
    }

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={pending}
            className="cursor-pointer rounded-full border border-outline-dark bg-surface-card-dark px-5 py-2.5 font-label text-label-md text-pure-white transition-colors duration-150 hover:bg-surface-dark-elevated disabled:cursor-not-allowed disabled:opacity-75"
        >
            {pending ? pendingLabel : label}
        </button>
    );
}
