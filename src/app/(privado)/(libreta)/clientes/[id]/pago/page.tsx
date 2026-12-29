import { Suspense } from "react";
import { FormularioPago } from "@/components/fiado/FormularioPago";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import { obtenerClienteParaAnotar } from "@/lib/datos/cuenta";
import { LARGO_MAXIMO_NOTA_MOVIMIENTO } from "@/lib/datos/movimientos";

export const metadata = { title: "Registrar pago · MiKiosco" };

async function Contenido({ params }: { params: PageProps<"/clientes/[id]/pago">["params"] }) {
  const { cliente, saldoCentavos } = await obtenerClienteParaAnotar((await params).id);
  return (
    <Pantalla volverA={`/clientes/${cliente.id}`} titulo="Registrar pago" detalle={`de ${cliente.nombre}`}>
      <ReiniciarAlSalir>
        <FormularioPago clienteId={cliente.id} saldoCentavos={saldoCentavos} largoNota={LARGO_MAXIMO_NOTA_MOVIMIENTO} />
      </ReiniciarAlSalir>
    </Pantalla>
  );
}

export default function RegistrarPago({ params }: PageProps<"/clientes/[id]/pago">) {
  return (
    <Suspense fallback={<p className="p-5">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
