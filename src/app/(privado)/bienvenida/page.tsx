import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BarraPrivada } from "@/components/BarraPrivada";
import { TarjetaPublica } from "@/components/TarjetaPublica";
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
    <>
      <BarraPrivada />
      <TarjetaPublica titulo="¡Bienvenido!">
        <p>Para empezar, contanos cómo se llama tu kiosco.</p>
        <Suspense fallback={<p>Cargando…</p>}>
          <Contenido />
        </Suspense>
      </TarjetaPublica>
    </>
  );
}
