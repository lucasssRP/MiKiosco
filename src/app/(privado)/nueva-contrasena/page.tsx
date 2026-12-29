import { Suspense } from "react";
import { BarraPrivada } from "@/components/BarraPrivada";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { exigirUsuario } from "@/lib/sesion";
import { FormularioNuevaContrasena } from "./FormularioNuevaContrasena";

// Se llega acá desde "Mi kiosco" o desde el link del email de recuperación (que ya te deja con la sesión iniciada).
async function Contenido() {
  await exigirUsuario();
  return <FormularioNuevaContrasena />;
}

export default function NuevaContrasena() {
  return (
    <>
      <BarraPrivada />
      <TarjetaPublica titulo="Elegí una contraseña nueva">
        <Suspense fallback={<p>Cargando…</p>}>
          <Contenido />
        </Suspense>
      </TarjetaPublica>
    </>
  );
}
