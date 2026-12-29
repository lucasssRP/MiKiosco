import type { MetadataRoute } from "next";

// Ficha de la app: le dice al celular (y a la computadora) cómo instalarla.
// Con esto MiKiosco queda con su ícono y se abre a pantalla completa, sin la barra del navegador.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "MiKiosco",
    short_name: "MiKiosco",
    description: "La libreta del kiosco: lo que te deben, en un solo lugar.",
    lang: "es-AR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1f3fd1",
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // "maskable": Android puede recortarlo en círculo. El dibujo entra entero en ese círculo.
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
