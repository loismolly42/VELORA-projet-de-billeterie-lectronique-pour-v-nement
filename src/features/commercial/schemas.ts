import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries";
import {
    BUDGET_CODES,
    EVENT_DURATIONS,
    EVENT_TYPES,
    REFERRAL_SOURCES,
    SERVICE_CODES,
} from "./types";

// Même format que la validation de l'API (StoreDemandeAccesRequest).
const PHONE_PATTERN = /^[0-9+().\s-]{6,30}$/;

function todayIso(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Les messages d'erreur viennent du dictionnaire de la langue courante.
export function createAccessRequestSchema(m: Dictionary["accessRequest"]["fieldErrors"]) {
    return z
        .object({
            // 1. Informations personnelles
            firstName: z.string().trim().min(1, m.firstName),
            lastName: z.string().trim().min(1, m.lastName),
            email: z.email({ error: m.email }),
            whatsapp: z.string().trim().regex(PHONE_PATTERN, m.whatsapp),
            personalLocation: z.string().trim().min(1, m.location),
            referralSource: z.union([z.enum(REFERRAL_SOURCES), z.literal("")]),
            referralOther: z.string(),
            // 2. Événement
            eventName: z.string().trim().min(1, m.eventName),
            eventType: z.enum(EVENT_TYPES),
            eventTypeOther: z.string(),
            eventDuration: z.enum(EVENT_DURATIONS),
            eventDate: z
                .string()
                .min(1, m.eventDate)
                .refine((value) => value === "" || value >= todayIso(), m.eventDatePast),
            eventEndDate: z.string(),
            startTime: z.string(),
            endTime: z.string(),
            eventCountry: z.string().trim().min(1, m.country),
            eventCity: z.string().trim().min(1, m.city),
            venue: z.string().trim().min(1, m.venue),
            guestCount: z
                .string()
                .trim()
                .regex(/^\d+$/, m.guestCount)
                .refine((value) => Number(value) >= 10, m.guestCount),
            // 3. Services
            services: z.array(z.enum(SERVICE_CODES)),
            agentsCount: z
                .string()
                .trim()
                .refine(
                    (value) =>
                        value === "" ||
                        (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 50),
                    m.agentsCount,
                ),
            requestAdvice: z.boolean(),
            // 4. Informations complémentaires
            budget: z.enum(BUDGET_CODES),
            specialNeeds: z.string(),
            comments: z.string(),
        })
        .superRefine((values, ctx) => {
            if (
                values.eventDuration === "PLUSIEURS_JOURS" &&
                (values.eventEndDate === "" || values.eventEndDate < values.eventDate)
            ) {
                ctx.addIssue({ code: "custom", path: ["eventEndDate"], message: m.eventEndDate });
            }
        });
}

export type AccessRequestValues = z.infer<ReturnType<typeof createAccessRequestSchema>>;

export function getDefaultValues(): AccessRequestValues {
    return {
        firstName: "",
        lastName: "",
        email: "",
        whatsapp: "",
        personalLocation: "",
        referralSource: "",
        referralOther: "",
        eventName: "",
        eventType: "MARIAGE",
        eventTypeOther: "",
        eventDuration: "UNE_JOURNEE",
        eventDate: "",
        eventEndDate: "",
        startTime: "18:00",
        endTime: "02:00",
        eventCountry: "",
        eventCity: "",
        venue: "",
        guestCount: "",
        services: ["INVITATIONS_NUMERIQUES", "BILLETS_QR", "CONTROLE_ACCES"],
        agentsCount: "",
        requestAdvice: false,
        budget: "NON_PRECISE",
        specialNeeds: "",
        comments: "",
    };
}
