// Formats renvoyés par l'API Laravel (module Identity : UserResource, RoleResource).

export type Role = {
    id: number;
    nom: string;
    code: string;
    description?: string | null;
    statut?: string;
};

export type User = {
    id: number;
    nom: string;
    prenom: string | null;
    email: string;
    telephone: string | null;
    statut: string;
    roles: Role[];
};

export type LoginPayload = {
    // L'API accepte l'e-mail ou le téléphone dans ce champ.
    identifiant: string;
    password: string;
};
