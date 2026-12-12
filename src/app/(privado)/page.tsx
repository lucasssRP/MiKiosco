import { Suspense } from "react";
import { connection } from "next/server";
import { Aviso } from "@/components/Aviso";
import { verificarConexion } from "@/lib/verificarConexion";

async function EstadoConexion() {
  await connection(); // Verifica en cada visita, no una sola vez al compilar.
  const resultado = await verificarConexion();
  if (resultado.ok) {
    return <Aviso tipo="exito" titulo="Conectado a Supabase ✓" />;
  }
  return (
    <Aviso tipo="error" titulo="No se pudo conectar a Supabase">
      {resultado.motivo}
    </Aviso>
  );
}

export default function Inicio() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <h1 className="text-5xl font-bold">Kiosco</h1>
      <Suspense fallback={<Aviso tipo="info" titulo="Verificando conexión…" />}>
        <EstadoConexion />
      </Suspense>
    </main>
  );
}
