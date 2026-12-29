"use client";

import { useState } from "react";
import type { MedioPago } from "@/lib/datos/movimientos";
import { centavosATexto, formatearPesos, textoACentavos } from "@/lib/montos";
import { mitadDelSaldo } from "@/lib/saldos";
import { BotonOpcion } from "./BotonOpcion";
import { CampoNota } from "./CampoNota";
import { FormularioMonto } from "./FormularioMonto";

const MEDIOS: { medio: MedioPago; texto: string }[] = [
  { medio: "efectivo", texto: "Efectivo" },
  { medio: "transferencia", texto: "Transferencia" },
];

// Registrar un pago: monto (o "Paga todo" / "La mitad"), cómo paga y guardar.
export function FormularioPago({
  clienteId,
  saldoCentavos,
  largoNota,
}: {
  clienteId: string;
  saldoCentavos: number;
  largoNota: number;
}) {
  const [monto, setMonto] = useState("");
  const [medio, setMedio] = useState<MedioPago>("efectivo");
  const leido = textoACentavos(monto);
  const queda = saldoCentavos - (leido.ok ? leido.centavos : 0);

  return (
    <FormularioMonto
      tipo="pago"
      clienteId={clienteId}
      pregunta="¿Cuánto te paga?"
      monto={monto}
      alCambiarMonto={setMonto}
      resumen={
        queda === 0 ? (
          <p>
            <strong>Queda al día</strong>
          </p>
        ) : (
          <p>
            {queda > 0 ? "Queda debiendo " : "Le queda a favor "}
            <strong>{formatearPesos(Math.abs(queda))}</strong>
          </p>
        )
      }
      atajos={
        saldoCentavos > 0 && (
          <>
            <BotonOpcion onClick={() => setMonto(centavosATexto(saldoCentavos))}>
              Paga todo: {formatearPesos(saldoCentavos)}
            </BotonOpcion>
            <BotonOpcion onClick={() => setMonto(centavosATexto(mitadDelSaldo(saldoCentavos)))}>La mitad</BotonOpcion>
          </>
        )
      }
    >
      <input type="hidden" name="medio_pago" value={medio} />
      <p id="como-te-paga" className="pb-1.5 text-14 font-semibold">
        Cómo te paga
      </p>
      <div role="group" aria-labelledby="como-te-paga" className="flex gap-2" onMouseDown={(e) => e.preventDefault()}>
        {MEDIOS.map((m) => (
          <BotonOpcion key={m.medio} elegido={medio === m.medio} onClick={() => setMedio(m.medio)}>
            {m.texto}
          </BotonOpcion>
        ))}
      </div>
      {/* En el celular no entra sin achicar el teclado; en la computadora hay lugar. */}
      <div className="hidden pt-3.5 lg:block">
        <CampoNota etiqueta="Nota (opcional)" largoMaximo={largoNota} />
      </div>
    </FormularioMonto>
  );
}
