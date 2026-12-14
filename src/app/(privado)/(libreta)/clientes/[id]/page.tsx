import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BotonLink, claseBoton } from "@/components/Botones";
import { Panel } from "@/components/fiado/Panel";
import { desarchivarCliente } from "@/lib/acciones/clientes";
import { obtenerCliente } from "@/lib/datos/clientes";

async function Contenido({ params }: { params: PageProps<"/clientes/[id]">["params"] }) {
  const { id } = await params;
  const cliente = await obtenerCliente(id);
  if (!cliente) notFound();

  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold break-words">{cliente.nombre}</h1>
          {cliente.telefono && <p className="text-xl text-gray-700">Tel.: {cliente.telefono}</p>}
          {cliente.nota && <p className="text-xl text-gray-700">{cliente.nota}</p>}
        </div>
        <BotonLink href={`/clientes/${cliente.id}/editar`} variante="secundario">
          Editar
        </BotonLink>
      </div>

      {!cliente.activo && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-amber-600 bg-amber-50 p-4 text-lg text-amber-950">
          <p className="flex-1">
            <strong>Cliente archivado.</strong> No aparece en la lista. Para anotarle algo, volvé a activarlo.
          </p>
          <form action={desarchivarCliente}>
            <input type="hidden" name="id" value={cliente.id} />
            <button type="submit" className={claseBoton("secundario")}>
              Volver a activar
            </button>
          </form>
        </div>
      )}

    </Panel>
  );
}

export default function DetalleCliente({ params }: PageProps<"/clientes/[id]">) {
  return (
    <Suspense fallback={<p className="p-8 text-xl">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
