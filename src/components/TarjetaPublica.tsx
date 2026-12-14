import type { ReactNode } from "react";

// Caja centrada para las pantallas sin sesión (ingresar, crear cuenta, etc.).
export function TarjetaPublica({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <p className="mb-6 text-2xl font-bold text-gray-700">MiKiosco</p>
      <section className="flex w-full max-w-lg flex-col gap-6 rounded-2xl border-2 border-gray-200 p-8 shadow-sm">
        <h1 className="text-4xl font-bold">{titulo}</h1>
        {children}
      </section>
    </main>
  );
}
