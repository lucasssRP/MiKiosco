import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BotonLink, claseBoton } from "@/components/Botones";
import { AnotarMovimiento } from "@/components/fiado/AnotarMovimiento";
import { BotonAnular } from "@/components/fiado/BotonAnular";
import { Historial } from "@/components/fiado/Historial";
import { Panel } from "@/components/fiado/Panel";
import { RecordarPorWhatsApp } from "@/components/fiado/RecordarPorWhatsApp";
import { SaldoCliente } from "@/components/fiado/SaldoCliente";
import { desarchivarCliente } from "@/lib/acciones/clientes";
import { obtenerCliente } from "@/lib/datos/clientes";
import { exigirKiosco } from "@/lib/datos/kioscos";
import { LARGO_MAXIMO_MOTIVO, LARGO_MAXIMO_NOTA_MOVIMIENTO, listarMovimientos } from "@/lib/datos/movimientos";
import { formatearFecha } from "@/lib/fechas";
import { formatearPesos } from "@/lib/montos";
import { calcularSaldo } from "@/lib/saldos";

export const metadata = { title: "Cuenta del cliente · MiKiosco" };

async function Contenido({ params }: { params: PageProps<"/clientes/[id]">["params"] }) {
  const { id } = await params;
  const [kiosco, cliente, movimientos] = await Promise.all([exigirKiosco(), obtenerCliente(id), listarMovimientos(id)]);
  if (!cliente) notFound();
  const saldo = calcularSaldo(movimientos);

  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold break-words">{cliente.nombre}</h1>
          {cliente.telefono && <p className="text-xl text-gray-700">Tel.: {cliente.telefono}</p>}
          {cliente.nota && <p className="text-xl text-gray-700">{cliente.nota}</p>}
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <RecordarPorWhatsApp
            nombreCliente={cliente.nombre}
            nombreKiosco={kiosco.nombre}
            telefono={cliente.telefono}
            saldoCentavos={saldo.saldoCentavos}
          />
          <BotonLink href={`/clientes/${cliente.id}/editar`} variante="secundario">
            Editar
          </BotonLink>
        </div>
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

      <SaldoCliente saldo={saldo} />

      {cliente.activo && (
        <AnotarMovimiento key={cliente.id} clienteId={cliente.id} largoNota={LARGO_MAXIMO_NOTA_MOVIMIENTO} />
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Movimientos</h2>
        <Historial
          movimientos={movimientos}
          accion={(m) => (
            <BotonAnular
              movimientoId={m.id}
              largoMotivo={LARGO_MAXIMO_MOTIVO}
              descripcion={`${m.tipo === "fiado" ? "Fiado" : "Pago"} de ${formatearPesos(m.monto_centavos)} del ${formatearFecha(m.fecha)}${m.nota ? ` (${m.nota})` : ""}.`}
            />
          )}
        />
      </section>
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
