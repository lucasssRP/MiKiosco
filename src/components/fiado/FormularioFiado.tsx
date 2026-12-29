"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { BotonPrincipal, claseCampo, MensajeFormulario } from "@/components/Formulario";
import { anotar, type EstadoMovimiento } from "@/lib/acciones/movimientos";
import { formatearPesos, sumarAlMonto, textoACentavos, tocarTecla } from "@/lib/montos";
import { avisoDeTope } from "@/lib/saldos";
import { BotonOpcion } from "./BotonOpcion";
import { CampoMonto } from "./CampoMonto";
import { BarraInferior } from "./Pantalla";
import { Teclado } from "./Teclado";

const ATAJOS_CENTAVOS = [50_000, 100_000, 200_000]; // + $ 500, + $ 1.000 y + $ 2.000

// Anotar un fiado: monto, qué se llevó (opcional) y guardar. Enter guarda y Escape vuelve.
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
  const router = useRouter();
  const [monto, setMonto] = useState("");
  const [nota, setNota] = useState("");
  const [estado, accion] = useActionState<EstadoMovimiento, FormData>(anotar, {});

  const leido = textoACentavos(monto);
  const saldoNuevo = saldoCentavos + (leido.ok ? leido.centavos : 0);
  const aviso = avisoDeTope(saldoNuevo, topeCentavos);

  return (
    <form
      action={accion}
      aria-label="Anotar fiado"
      onKeyDown={(e) => e.key === "Escape" && router.push(`/clientes/${clienteId}`)}
      className="pantalla-monto flex flex-1 flex-col"
    >
      <input type="hidden" name="tipo" value="fiado" />
      <input type="hidden" name="cliente_id" value={clienteId} />

      <div className="px-5 pt-(--aire-arriba) pb-(--aire-abajo) text-center text-15">
        <p className="text-gris">¿Cuánto se lleva?</p>
        <CampoMonto texto={monto} alCambiar={setMonto} className="text-azul" />
        <p>
          {saldoNuevo < 0 ? "Le queda a favor " : "Va a deber "}
          <strong>{formatearPesos(Math.abs(saldoNuevo))}</strong>
        </p>
        {aviso && topeCentavos && (
          <p role="status" className={`-mb-5 font-semibold ${aviso === "pasado" ? "text-rojo" : "text-gris"}`}>
            {aviso === "pasado" ? "Se pasa de su tope de " : "Está cerca de su tope de "}
            {formatearPesos(topeCentavos)}
          </p>
        )}
      </div>

      {estado.error && (
        <div className="px-5 pb-3">
          <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>
        </div>
      )}

      <div className="flex gap-2 px-5 pb-3" onMouseDown={(e) => e.preventDefault()}>
        {ATAJOS_CENTAVOS.map((c) => (
          <BotonOpcion key={c} onClick={() => setMonto((m) => sumarAlMonto(m, c))}>
            + {formatearPesos(c)}
          </BotonOpcion>
        ))}
      </div>

      <label className="flex flex-col gap-1.5 px-5 pb-3.5">
        <span className="text-14 font-semibold">Qué se llevó (opcional)</span>
        <input
          name="nota"
          autoComplete="off"
          maxLength={largoNota}
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          className={`${claseCampo} h-12 rounded-xl px-3.5 text-16`}
        />
      </label>

      <Teclado alTocar={(t) => setMonto((m) => tocarTecla(m, t))} />

      <BarraInferior>
        <BotonPrincipal variante="fiado" textoEnviando="Guardando…">
          Guardar fiado
        </BotonPrincipal>
      </BarraInferior>
    </form>
  );
}
