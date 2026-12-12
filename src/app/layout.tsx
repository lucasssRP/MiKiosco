import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kiosco",
  description: "La libreta del kiosco: lo que te deben, en un solo lugar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
