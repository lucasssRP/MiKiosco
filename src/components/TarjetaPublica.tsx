import type { ReactNode } from "react";

// Pantallas de un solo formulario (ingresar, crear cuenta, bienvenida, etc.).
// En el celular ocupa toda la pantalla; en la computadora es una caja centrada.
export function TarjetaPublica({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center sm:justify-center sm:p-8">
      <section className="flex w-full max-w-lg flex-col gap-6 px-5 py-8 sm:rounded-2xl sm:border-[1.5px] sm:border-renglon sm:p-8">
        <div>
          <p className="text-16 font-bold text-azul">MiKiosco</p>
          <h1 className="text-24 font-bold leading-tight">{titulo}</h1>
        </div>
        {children}
      </section>
    </main>
  );
}
