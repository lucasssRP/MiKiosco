import type { NextConfig } from "next";

const enDesarrollo = process.env.NODE_ENV === "development";

// Qué puede cargar la web: solo cosas propias. Así, si alguien lograra meter código de otra página,
// el navegador no podría traerlo ni mandarle datos afuera. Los scripts "inline" los necesita Next.js.
const politicaDeContenido = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${enDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // Nadie puede mostrar MiKiosco adentro de otra página para engañarte.
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false, // No decir con qué está hecha la web.
  // Netlify avisa la dirección oficial de la web al publicarla (variable URL). La usamos para los links
  // de los emails, así no dependen de lo que mande el navegador. En tu compu queda vacía.
  env: { DIRECCION_WEB: process.env.NETLIFY ? (process.env.URL ?? "") : "" },
  async headers() {
    return [
      {
        source: "/:ruta*",
        headers: [
          { key: "Content-Security-Policy", value: politicaDeContenido },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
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
