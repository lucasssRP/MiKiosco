import { Suspense } from "react";
import { redirect } from "next/navigation";
import { obtenerMiKiosco, LARGO_MAXIMO_NOMBRE_KIOSCO } from "@/lib/datos/kioscos";
import { FormularioKiosco } from "./FormularioKiosco";

// Primera vez que entrás: te pide solo el nombre del kiosco.
async function Contenido() {
  const kiosco = await obtenerMiKiosco();
  if (kiosco) redirect("/"); // Ya tenés kiosco: no hay nada que crear.
  return <FormularioKiosco largoMaximo={LARGO_MAXIMO_NOMBRE_KIOSCO} />;
}

export default function Bienvenida() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <section className="flex w-full max-w-lg flex-col gap-6 rounded-2xl border-2 border-gray-200 p-8 shadow-sm">
        <h1 className="text-4xl font-bold">¡Bienvenido!</h1>
        <p className="text-xl">Para empezar, contanos cómo se llama tu kiosco.</p>
        <Suspense fallback={<p className="text-lg">Cargando…</p>}>
          <Contenido />
        </Suspense>
      </section>
    </main>
  );
}
