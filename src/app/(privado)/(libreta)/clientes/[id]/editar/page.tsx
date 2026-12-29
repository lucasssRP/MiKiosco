import { Suspense } from "react";
import { notFound } from "next/navigation";
import { claseBoton } from "@/components/Botones";
import { FormularioCliente } from "@/components/fiado/FormularioCliente";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import { archivarCliente, desarchivarCliente } from "@/lib/acciones/clientes";
import {
  LARGO_MAXIMO_NOMBRE_CLIENTE,
  LARGO_MAXIMO_NOTA_CLIENTE,
  LARGO_MAXIMO_TELEFONO,
  obtenerCliente,
} from "@/lib/datos/clientes";

export const metadata = { title: "Editar cliente · MiKiosco" };

async function Contenido({ params }: { params: PageProps<"/clientes/[id]/editar">["params"] }) {
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();

  return (
    <Pantalla volverA={`/clientes/${cliente.id}`} titulo="Editar cliente" detalle={cliente.nombre}>
      <ReiniciarAlSalir>
        <FormularioCliente
          cliente={cliente}
          largos={{ nombre: LARGO_MAXIMO_NOMBRE_CLIENTE, telefono: LARGO_MAXIMO_TELEFONO, nota: LARGO_MAXIMO_NOTA_CLIENTE }}
        />
      </ReiniciarAlSalir>

      <section className="flex flex-1 flex-col gap-3 bg-azul-suave px-5 py-6 text-15">
        {cliente.activo ? (
          <>
            <h2 className="text-19 font-bold">Archivar cliente</h2>
            <p>
              Deja de aparecer en la lista, pero no se borra nada: lo anotado y lo que debe quedan guardados. Lo podés
              volver a activar cuando quieras.
            </p>
            <form action={archivarCliente}>
              <input type="hidden" name="id" value={cliente.id} />
              <button type="submit" className={claseBoton("peligro", "mediano", "w-full")}>
                Archivar cliente
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-19 font-bold">Cliente archivado</h2>
            <p>No aparece en la lista salvo que marques “Mostrar archivados”.</p>
            <form action={desarchivarCliente}>
              <input type="hidden" name="id" value={cliente.id} />
              <button type="submit" className={claseBoton("secundario", "mediano", "w-full")}>
                Volver a activar
              </button>
            </form>
          </>
        )}
      </section>
    </Pantalla>
  );
}

export default function EditarCliente({ params }: PageProps<"/clientes/[id]/editar">) {
  return (
    <Suspense fallback={<p className="p-5">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
