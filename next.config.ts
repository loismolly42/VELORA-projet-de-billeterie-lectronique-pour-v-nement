import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Permet de tester en développement depuis un téléphone du même réseau Wi-Fi.
  allowedDevOrigins: ["192.168.1.125"],
  cacheComponents: true,
  // Les seuls cadres autorisés sont ceux du site : un modèle importé ne peut pas
  // emmener son cadre (et les données de l'invité) vers un site extérieur.
  async headers() {
    return [{ source: "/((?!modeles/).*)", headers: [{ key: "Content-Security-Policy", value: "frame-src 'self'" }] }];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
