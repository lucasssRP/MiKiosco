"use client";

import { useActionState, useRef } from "react";
import { Boton } from "@/components/Botones";
import { Campo, MensajeFormulario } from "@/components/Formulario";
import { anular, type EstadoMovimiento } from "@/lib/acciones/movimientos";

// Botón "Anular" de un movimiento. Pide confirmación y el motivo en una ventanita.
// Anular no borra: el movimiento queda en el historial, tachado, y deja de contar en el saldo.
export function BotonAnular({
  movimientoId,
  descripcion,
  largoMotivo,
}: {
  movimientoId: string;
  descripcion: string;
  largoMotivo: number;
}) {
  const ventana = useRef<HTMLDialogElement>(null);
  const [estado, accion, enviando] = useActionState<EstadoMovimiento, FormData>(async (anterior, datos) => {
    const resultado = await anular(anterior, datos);
    if (resultado.exito) ventana.current?.close();
    return resultado;
  }, {});

  return (
    <>
      <Boton variante="peligro" className="px-4 py-2 text-base" onClick={() => ventana.current?.showModal()}>
        Anular
      </Boton>
      <dialog
        ref={ventana}
        aria-label="Anular movimiento"
        className="m-auto w-full max-w-lg rounded-2xl border-4 border-red-700 p-0 backdrop:bg-black/50"
      >
        <form action={accion} className="flex flex-col gap-4 p-6">
          <h2 className="text-2xl font-bold">¿Anular este movimiento?</h2>
          <p className="text-xl">{descripcion}</p>
          <p className="text-lg text-gray-700">
            No se borra: queda tachado en el historial y deja de contar en el saldo. No se puede deshacer.
          </p>
          {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
          <input type="hidden" name="movimiento_id" value={movimientoId} />
          <Campo
            etiqueta="Motivo"
            name="motivo"
            required
            autoFocus
            autoComplete="off"
            maxLength={largoMotivo}
            placeholder="Por ejemplo: lo anoté dos veces"
          />
          <div className="flex flex-wrap gap-3">
            <Boton type="submit" variante="fiado" disabled={enviando} className="min-w-40 flex-1">
              {enviando ? "Anulando…" : "Sí, anular"}
            </Boton>
            <Boton variante="secundario" onClick={() => ventana.current?.close()}>
              No, volver
            </Boton>
          </div>
        </form>
      </dialog>
    </>
  );
}
