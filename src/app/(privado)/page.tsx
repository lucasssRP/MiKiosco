import { Suspense } from "react";
import { Aviso } from "@/components/Aviso";
import { exigirUsuario } from "@/lib/sesion";

async function Contenido() {
  const usuario = await exigirUsuario();
  return <Aviso tipo="exito" titulo="Ingresaste ✓">Estás usando la cuenta {usuario.email}.</Aviso>;
}

export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <Suspense fallback={<Aviso tipo="info" titulo="Cargando…" />}>
        <Contenido />
      </Suspense>
    </main>
  );
}
