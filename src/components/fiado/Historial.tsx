import type { ReactNode } from "react";
import type { Movimiento } from "@/lib/datos/movimientos";
import { formatearFecha } from "@/lib/fechas";
import { formatearPesos } from "@/lib/montos";

// Historial de movimientos de un cliente, del más nuevo al más viejo.
// Los anulados se ven tachados, con el motivo. `accion` permite agregar un botón a cada uno.
export function Historial({
  movimientos,
  accion,
}: {
  movimientos: Movimiento[];
  accion?: (m: Movimiento) => ReactNode;
}) {
  if (movimientos.length === 0) {
    return <p className="rounded-xl bg-gray-50 p-6 text-xl text-gray-700">Todavía no hay movimientos.</p>;
  }
  return (
    <ol className="flex flex-col gap-2" aria-label="Movimientos">
      {movimientos.map((m) => {
        const anulado = Boolean(m.anulado_en);
        const esFiado = m.tipo === "fiado";
        return (
          <li
            key={m.id}
            data-testid="movimiento"
            data-anulado={anulado ? "si" : "no"}
            className={`flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border-2 px-4 py-3 ${
              anulado ? "border-gray-200 bg-gray-50 text-gray-500" : "border-gray-200"
            }`}
          >
            <div className={`flex min-w-0 flex-1 flex-col ${anulado ? "line-through" : ""}`}>
              <span className="text-xl">
                <span className={`font-bold ${anulado ? "" : esFiado ? "text-red-800" : "text-green-800"}`}>
                  {esFiado ? "Fiado" : "Pago"} {formatearPesos(m.monto_centavos)}
                </span>
                {m.nota && <span className="text-gray-700"> · {m.nota}</span>}
              </span>
              <span className="text-base text-gray-600">{formatearFecha(m.fecha)}</span>
            </div>
            {anulado ? (
              <p className="w-full text-base text-gray-700">
                <strong>Anulado</strong> el {formatearFecha(m.anulado_en!)}: {m.motivo_anulacion}
              </p>
            ) : (
              accion?.(m)
            )}
          </li>
        );
      })}
    </ol>
  );
}
