import axios from "axios";

// Client HTTP du navigateur.
//
// Le navigateur n'appelle jamais Laravel directement : il appelle les routes
// Next.js de ce projet (/api/...), qui lisent le jeton dans un cookie httpOnly
// et relaient la requête vers l'API Laravel (voir app/api/[...path]/route.ts).
// Résultat : pas de CORS à configurer et le jeton reste inaccessible au JavaScript.
export const apiClient = axios.create({
    baseURL: "/api",
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
    },
});
