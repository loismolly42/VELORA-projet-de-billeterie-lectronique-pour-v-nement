// Nom du cookie httpOnly qui contient le jeton Sanctum de l'utilisateur.
export const SESSION_COOKIE = "velora_token";

// Durée de vie du cookie (7 jours). Les jetons Sanctum n'expirent pas côté
// Laravel (config/sanctum.php : expiration = null) : c'est le cookie qui borne la session.
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
