import { Suspense } from "react";
import { FormularioFiado } from "@/components/fiado/FormularioFiado";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import { obtenerClienteParaAnotar } from "@/lib/datos/cuenta";
import { LARGO_MAXIMO_NOTA_MOVIMIENTO } from "@/lib/datos/movimientos";

export const metadata = { title: "Anotar fiado · MiKiosco" };

async function Contenido({ params }: { params: PageProps<"/clientes/[id]/fiado">["params"] }) {
  const { cliente, saldoCentavos } = await obtenerClienteParaAnotar((await params).id);
  return (
    <Pantalla volverA={`/clientes/${cliente.id}`} titulo="Anotar fiado" detalle={`para ${cliente.nombre}`}>
      <ReiniciarAlSalir>
        <FormularioFiado
          clienteId={cliente.id}
          saldoCentavos={saldoCentavos}
          topeCentavos={cliente.tope_fiado_centavos}
          largoNota={LARGO_MAXIMO_NOTA_MOVIMIENTO}
        />
      </ReiniciarAlSalir>
    </Pantalla>
  );
}

export default function AnotarFiado({ params }: PageProps<"/clientes/[id]/fiado">) {
  return (
    <Suspense fallback={<p className="p-5">Cargando…</p>}>
      <Contenido params={params} />
    </Suspense>
  );
}
