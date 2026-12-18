import { apiClient } from "./client";

export const checkApi = async () => {
    try {
        const response = await apiClient.get("/user");

        return response.data;
    } catch (error) {
        console.error("Erreur de communication avec l'API :", error);
        throw error;
    }
};