"use client";

import { useState } from "react";
import { formatearPesos, sumarAlMonto, textoACentavos } from "@/lib/montos";
import { avisoDeTope } from "@/lib/saldos";
import { BotonOpcion } from "./BotonOpcion";
import { CampoNota } from "./CampoNota";
import { FormularioMonto } from "./FormularioMonto";

const ATAJOS_CENTAVOS = [50_000, 100_000, 200_000]; // + $ 500, + $ 1.000 y + $ 2.000

// Anotar un fiado: monto, qué se llevó (opcional) y guardar.
export function FormularioFiado({
  clienteId,
  saldoCentavos,
  topeCentavos,
  largoNota,
}: {
  clienteId: string;
  saldoCentavos: number;
  topeCentavos: number | null;
  largoNota: number;
}) {
  const [monto, setMonto] = useState("");
  const leido = textoACentavos(monto);
  const saldoNuevo = saldoCentavos + (leido.ok ? leido.centavos : 0);
  const aviso = avisoDeTope(saldoNuevo, topeCentavos);

  return (
    <FormularioMonto
      tipo="fiado"
      clienteId={clienteId}
      pregunta="¿Cuánto se lleva?"
      monto={monto}
      alCambiarMonto={setMonto}
      resumen={
        <>
          <p>
            {saldoNuevo < 0 ? "Le queda a favor " : "Va a deber "}
            <strong>{formatearPesos(Math.abs(saldoNuevo))}</strong>
          </p>
          {aviso && topeCentavos && (
            // Ocupa el aire de abajo: así el teclado no se mueve mientras se escribe.
            <p role="status" className={`-mb-5 font-semibold ${aviso === "pasado" ? "text-rojo" : "text-gris"}`}>
              {aviso === "pasado" ? "Se pasa de su tope de " : "Está cerca de su tope de "}
              {formatearPesos(topeCentavos)}
            </p>
          )}
        </>
      }
      atajos={ATAJOS_CENTAVOS.map((c) => (
        <BotonOpcion key={c} onClick={() => setMonto((m) => sumarAlMonto(m, c))}>
          + {formatearPesos(c)}
        </BotonOpcion>
      ))}
    >
      <CampoNota etiqueta="Qué se llevó (opcional)" largoMaximo={largoNota} />
    </FormularioMonto>
  );
}
