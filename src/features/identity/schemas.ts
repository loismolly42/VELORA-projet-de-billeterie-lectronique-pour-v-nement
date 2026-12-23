import { z } from "zod";

// Les messages d'erreur viennent du dictionnaire de la langue courante.
export function createLoginSchema(messages: { emailInvalid: string; passwordRequired: string }) {
    return z.object({
        email: z.email({ error: messages.emailInvalid }),
        password: z.string().min(1, { error: messages.passwordRequired }),
    });
}

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

export function createForgotPasswordSchema(messages: { emailInvalid: string }) {
    return z.object({
        email: z.email({ error: messages.emailInvalid }),
    });
}

export type ForgotPasswordValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>;
