import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "./globals.css";

// La letra se descarga al armar la web y la sirve la propia web (no se le pide a Google en cada visita).
const onest = Onest({ subsets: ["latin"], variable: "--letra-onest" });

export const metadata: Metadata = {
  title: "MiKiosco",
  description: "La libreta del kiosco: lo que te deben, en un solo lugar.",
  // Para el iPhone: nombre abajo del ícono y pantalla completa al abrirla desde el inicio.
  appleWebApp: { capable: true, title: "MiKiosco", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#1f3fd1" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
