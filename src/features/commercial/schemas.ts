import { z } from "zod";
import {
    CLIENT_PROFILES,
    EVENT_TYPES,
    INVITATION_TYPES,
    SERVICE_CODES,
} from "./types";

const required = z.string().trim().min(1);
const positiveInt = z
    .string()
    .trim()
    .regex(/^\d+$/)
    .refine((value) => Number(value) >= 1);

// Entier facultatif : vide = accepté, sinon doit respecter le minimum.
const optionalInt = (min: number) =>
    z
        .string()
        .trim()
        .refine((value) => value === "" || (/^\d+$/.test(value) && Number(value) >= min));

export const accessRequestSchema = z
    .object({
        // 1. Client
        clientName: required,
        clientEmail: z.email(),
        clientPhone: required,
        clientWhatsapp: z.string(),
        clientCountry: required,
        clientCity: required,
        clientProfile: z.enum(CLIENT_PROFILES),
        // 2. Événement
        eventName: required,
        eventType: z.enum(EVENT_TYPES),
        eventDate: required,
        eventStart: required,
        eventEnd: z.string(),
        eventVenue: required,
        eventCity: required,
        eventAddress: required,
        eventDescription: z.string(),
        // 3. Invités
        guestTotal: positiveInt,
        invitationCount: positiveInt,
        invitationType: z.enum(INVITATION_TYPES),
        companionsAllowed: z.enum(["yes", "no"]),
        companionsMax: z.string(),
        addGuestsLater: z.boolean(),
        // 4. Services
        services: z.array(z.enum(SERVICE_CODES)),
        agentsCount: optionalInt(1),
        wristbandsQty: optionalInt(10),
        printCopies: optionalInt(10),
        // 5. Budget
        budgetEstimate: z.string(),
        specialNeeds: z.string(),
        extraInstructions: z.string(),
        // 6. Consentement
        consent: z.boolean().refine((value) => value === true),
    })
    .superRefine((values, ctx) => {
        if (values.companionsAllowed === "yes") {
            const max = Number(values.companionsMax);
            if (!/^\d+$/.test(values.companionsMax.trim()) || max < 1 || max > 10) {
                ctx.addIssue({ code: "custom", path: ["companionsMax"], message: "invalid" });
            }
        }
    });

export type AccessRequestValues = z.infer<typeof accessRequestSchema>;

// Champs contrôlés à chaque étape (le consentement est contrôlé à l'étape 6).
export const STEP_FIELDS: (keyof AccessRequestValues)[][] = [
    ["clientName", "clientEmail", "clientPhone", "clientWhatsapp", "clientCountry", "clientCity", "clientProfile"],
    ["eventName", "eventType", "eventDate", "eventStart", "eventEnd", "eventVenue", "eventCity", "eventAddress", "eventDescription"],
    ["guestTotal", "invitationCount", "invitationType", "companionsAllowed", "companionsMax", "addGuestsLater"],
    ["services", "agentsCount", "wristbandsQty", "printCopies"],
    ["budgetEstimate", "specialNeeds", "extraInstructions"],
    ["consent"],
];

export function getDefaultValues(defaultCountry: string): AccessRequestValues {
    return {
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        clientWhatsapp: "",
        clientCountry: defaultCountry,
        clientCity: "",
        clientProfile: "PARTICULIER",
        eventName: "",
        eventType: "MARIAGE",
        eventDate: "",
        eventStart: "18:00",
        eventEnd: "",
        eventVenue: "",
        eventCity: "",
        eventAddress: "",
        eventDescription: "",
        guestTotal: "",
        invitationCount: "",
        invitationType: "NOMINATIVES",
        companionsAllowed: "yes",
        companionsMax: "1",
        addGuestsLater: true,
        services: [
            "INVITATIONS_NUMERIQUES",
            "DISTRIBUTION_WHATSAPP",
            "GESTION_RSVP",
            "CONTROLE_ACCES_QR",
        ],
        agentsCount: "",
        wristbandsQty: "",
        printCopies: "",
        budgetEstimate: "",
        specialNeeds: "",
        extraInstructions: "",
        consent: false,
    };
}
