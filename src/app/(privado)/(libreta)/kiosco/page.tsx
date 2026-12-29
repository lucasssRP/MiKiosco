import { Suspense } from "react";
import { BotonSalir } from "@/components/BotonSalir";
import { FormularioAlias } from "@/components/fiado/FormularioAlias";
import { Pantalla } from "@/components/fiado/Pantalla";
import { exigirKiosco } from "@/lib/datos/kioscos";
import { exigirUsuario } from "@/lib/sesion";

export const metadata = { title: "Mi kiosco · MiKiosco" };

async function Contenido() {
  const [usuario, kiosco] = await Promise.all([exigirUsuario(), exigirKiosco()]);
  return (
    <div className="flex flex-col gap-6 px-5 py-4">
      <p className="text-19 font-bold break-words">{kiosco.nombre}</p>
      <FormularioAlias alias={kiosco.alias_transferencia} />
      <section className="flex flex-col items-start gap-2 border-t border-renglon pt-5">
        <h2 className="text-15 font-semibold">Tu cuenta</h2>
        <p className="break-all text-gris">{usuario.email}</p>
        <BotonSalir />
      </section>
    </div>
  );
}

// Datos del kiosco y de tu cuenta. En el celular se llega tocando el nombre del kiosco.
export default function MiKiosco() {
  return (
    <Pantalla volverA="/" titulo="Mi kiosco">
      <Suspense fallback={<p className="p-5">Cargando…</p>}>
        <Contenido />
      </Suspense>
    </Pantalla>
  );
}
