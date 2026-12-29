import { Suspense } from "react";
import { notFound } from "next/navigation";
import { claseBoton } from "@/components/Botones";
import { FormularioCliente } from "@/components/fiado/FormularioCliente";
import { Panel } from "@/components/fiado/Panel";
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
    <Panel titulo={`Editar a ${cliente.nombre}`}>
      <FormularioCliente
        cliente={cliente}
        largos={{ nombre: LARGO_MAXIMO_NOMBRE_CLIENTE, telefono: LARGO_MAXIMO_TELEFONO, nota: LARGO_MAXIMO_NOTA_CLIENTE }}
      />

      <section className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-gray-200 p-6">
        {cliente.activo ? (
          <>
            <h2 className="text-2xl font-bold">Archivar cliente</h2>
            <p className="text-lg text-gray-700">
              Deja de aparecer en la lista, pero no se borra nada: su historial y lo que debe quedan guardados.
              Lo podés volver a activar cuando quieras.
            </p>
            <form action={archivarCliente}>
              <input type="hidden" name="id" value={cliente.id} />
              <button type="submit" className={claseBoton("peligro")}>
                Archivar cliente
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold">Cliente archivado</h2>
            <p className="text-lg text-gray-700">No aparece en la lista salvo que marques “Mostrar archivados”.</p>
            <form action={desarchivarCliente}>
              <input type="hidden" name="id" value={cliente.id} />
              <button type="submit" className={claseBoton("secundario")}>
                Volver a activar
              </button>
            </form>
          </>
        )}
      </section>
    </Panel>
  );
}

export default function EditarCliente({ params }: PageProps<"/clientes/[id]/editar">) {
  return (
    <Suspense fallback={<p className="p-8 text-xl">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
