import { Suspense } from "react";
import { BotonLink } from "@/components/Botones";
import { IconoNuevoCliente } from "@/components/Iconos";
import { ElegirCliente } from "@/components/fiado/ElegirCliente";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import { listarClientes } from "@/lib/datos/clientes";

export const metadata = { title: "Anotar fiado · MiKiosco" };

async function Contenido() {
  const clientes = await listarClientes();
  return (
    <ReiniciarAlSalir>
      <ElegirCliente clientes={clientes.filter((c) => c.activo)} />
    </ReiniciarAlSalir>
  );
}

// "Anotar fiado" desde el inicio: primero hay que elegir el cliente.
export default function ElegirParaAnotar() {
  return (
    <Pantalla
      volverA="/"
      titulo="Anotar fiado"
      detalle="¿A quién le anotás?"
      accion={
        <BotonLink href="/clientes/nuevo" variante="secundario" tamano="chico">
          <IconoNuevoCliente className="size-5" />
          Nuevo
        </BotonLink>
      }
    >
      <Suspense fallback={<p className="p-5">Cargando clientes…</p>}>
        <Contenido />
      </Suspense>
    </Pantalla>
  );
}
