import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ArmarRecordatorio } from "@/components/fiado/ArmarRecordatorio";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import { obtenerCliente } from "@/lib/datos/clientes";
import { exigirKiosco } from "@/lib/datos/kioscos";
import { listarMovimientos } from "@/lib/datos/movimientos";
import { detalleParaMensaje } from "@/lib/descripciones";
import { formatearPesos } from "@/lib/montos";
import { calcularSaldo, movimientosDeLaDeuda } from "@/lib/saldos";
import { telefonoParaWhatsApp } from "@/lib/whatsapp";

export const metadata = { title: "Recordar por WhatsApp · MiKiosco" };

const RENGLONES_MAXIMOS = 15; // Para que el mensaje no quede larguísimo.

async function Contenido({ params }: { params: PageProps<"/clientes/[id]/whatsapp">["params"] }) {
  const { id } = await params;
  const [kiosco, cliente, movimientos] = await Promise.all([exigirKiosco(), obtenerCliente(id), listarMovimientos(id)]);
  if (!cliente) notFound();
  const { saldoCentavos } = calcularSaldo(movimientos);
  const numero = telefonoParaWhatsApp(cliente.telefono);
  // Sin teléfono o sin deuda no hay nada que mandar: la cuenta muestra el botón desactivado y por qué.
  if (!numero.ok || saldoCentavos <= 0) redirect(`/clientes/${cliente.id}`);

  return (
    <Pantalla volverA={`/clientes/${cliente.id}`} titulo="Recordar por WhatsApp" detalle={`a ${cliente.nombre}`}>
      <ReiniciarAlSalir>
        <ArmarRecordatorio
          key={kiosco.alias_transferencia}
          numero={numero.numero}
          nombreCliente={cliente.nombre}
          nombreKiosco={kiosco.nombre}
          saldoTexto={formatearPesos(saldoCentavos)}
          alias={kiosco.alias_transferencia}
          detalle={detalleParaMensaje(movimientosDeLaDeuda(movimientos, RENGLONES_MAXIMOS), new Date())}
        />
      </ReiniciarAlSalir>
    </Pantalla>
  );
}

export default function Recordar({ params }: PageProps<"/clientes/[id]/whatsapp">) {
  return (
    <Suspense fallback={<p className="p-5">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
