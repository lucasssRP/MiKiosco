import { Suspense } from "react";
import { exigirKiosco } from "@/lib/datos/kioscos";

async function Contenido() {
  const kiosco = await exigirKiosco(); // Si todavía no tiene kiosco, lo manda a la bienvenida.
  return (
    <>
      <h1 className="text-5xl font-bold">{kiosco.nombre}</h1>
      <p className="text-2xl text-gray-700">Acá vas a ver tu libreta de fiado</p>
    </>
  );
}

export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <Suspense fallback={<p className="text-xl">Cargando…</p>}>
        <Contenido />
      </Suspense>
    </main>
  );
}
