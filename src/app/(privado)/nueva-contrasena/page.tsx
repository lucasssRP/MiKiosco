import { Suspense } from "react";
import { exigirUsuario } from "@/lib/sesion";
import { FormularioNuevaContrasena } from "./FormularioNuevaContrasena";

// Se llega acá desde el link del email de recuperación (que ya te deja con la sesión iniciada).
async function Contenido() {
  await exigirUsuario();
  return <FormularioNuevaContrasena />;
}

export default function NuevaContrasena() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <section className="flex w-full max-w-lg flex-col gap-6 rounded-2xl border-2 border-gray-200 p-8 shadow-sm">
        <h1 className="text-4xl font-bold">Elegí una contraseña nueva</h1>
        <Suspense fallback={<p className="text-lg">Cargando…</p>}>
          <Contenido />
        </Suspense>
      </section>
    </main>
  );
}
