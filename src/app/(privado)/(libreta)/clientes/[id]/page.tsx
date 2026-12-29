import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BotonLink, claseBoton } from "@/components/Botones";
import { IconoEditar } from "@/components/Iconos";
import { AnotarMovimiento } from "@/components/fiado/AnotarMovimiento";
import { Historial } from "@/components/fiado/Historial";
import { Pantalla } from "@/components/fiado/Pantalla";
import { RecordarPorWhatsApp } from "@/components/fiado/RecordarPorWhatsApp";
import { SaldoCliente } from "@/components/fiado/SaldoCliente";
import { desarchivarCliente } from "@/lib/acciones/clientes";
import { obtenerCliente } from "@/lib/datos/clientes";
import { exigirKiosco } from "@/lib/datos/kioscos";
import { LARGO_MAXIMO_MOTIVO, LARGO_MAXIMO_NOTA_MOVIMIENTO, listarMovimientos } from "@/lib/datos/movimientos";
import { diasDesde, textoHaceDias } from "@/lib/fechas";
import { calcularSaldo } from "@/lib/saldos";

export const metadata = { title: "Cuenta del cliente · MiKiosco" };

async function Contenido({ params }: { params: PageProps<"/clientes/[id]">["params"] }) {
  const { id } = await params;
  const [kiosco, cliente, movimientos] = await Promise.all([exigirKiosco(), obtenerCliente(id), listarMovimientos(id)]);
  if (!cliente) notFound();
  const { saldoCentavos } = calcularSaldo(movimientos);
  const ultimoPago = movimientos.find((m) => m.tipo === "pago" && !m.anulado_en);

  return (
    <Pantalla
      volverA="/"
      titulo={cliente.nombre}
      detalle={cliente.telefono}
      accion={
        <BotonLink href={`/clientes/${cliente.id}/editar`} variante="secundario" tamano="chico">
          <IconoEditar className="size-4.5" />
          Editar
        </BotonLink>
      }
    >
      <SaldoCliente
        saldoCentavos={saldoCentavos}
        pagos={ultimoPago ? `Pagó por última vez ${textoHaceDias(diasDesde(ultimoPago.fecha, new Date()))}` : "Todavía no hizo ningún pago"}
      />
      {cliente.nota && <p className="px-5 pb-4 text-15 break-words">Nota: {cliente.nota}</p>}

      {cliente.activo ? (
        <div className="px-5 pb-2.5">
          <AnotarMovimiento key={cliente.id} clienteId={cliente.id} largoNota={LARGO_MAXIMO_NOTA_MOVIMIENTO} />
        </div>
      ) : (
        <div className="mx-5 mb-4 flex flex-col gap-3 rounded-2xl bg-azul-suave p-4 text-15">
          <p>
            <strong>Cliente archivado.</strong> No aparece en la lista. Para anotarle algo, volvé a activarlo.
          </p>
          <form action={desarchivarCliente}>
            <input type="hidden" name="id" value={cliente.id} />
            <button type="submit" className={claseBoton("secundario", "chico", "w-full")}>
              Volver a activar
            </button>
          </form>
        </div>
      )}

      <div className="px-5 pb-4.5">
        <RecordarPorWhatsApp
          nombreCliente={cliente.nombre}
          nombreKiosco={kiosco.nombre}
          telefono={cliente.telefono}
          saldoCentavos={saldoCentavos}
        />
      </div>

      <Historial movimientos={movimientos} largoMotivo={LARGO_MAXIMO_MOTIVO} />
    </Pantalla>
  );
}

export default function DetalleCliente({ params }: PageProps<"/clientes/[id]">) {
  return (
    <Suspense fallback={<p className="p-5">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
