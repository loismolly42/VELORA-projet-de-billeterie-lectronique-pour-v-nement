import { z } from "zod";

export const loginSchema = z.object({
    email: z.email({ error: "Veuillez saisir une adresse e-mail valide." }),
    password: z.string().min(1, { error: "Veuillez saisir votre mot de passe." }),
});

export type LoginValues = z.infer<typeof loginSchema>;
