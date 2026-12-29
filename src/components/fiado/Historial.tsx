import type { Movimiento } from "@/lib/datos/movimientos";
import { describirMovimiento } from "@/lib/descripciones";
import { fechaCorta, formatearFecha } from "@/lib/fechas";
import { formatearPesos } from "@/lib/montos";
import { saldosDespuesDeCadaUno } from "@/lib/saldos";
import { Cuaderno } from "./Cuaderno";
import { RenglonMovimiento } from "./RenglonMovimiento";

// "Lo anotado": los movimientos del cliente como renglones, del más nuevo al más viejo.
// Tocar uno muestra el detalle y permite anularlo. Los anulados quedan tachados, con el motivo.
export function Historial({ movimientos, largoMotivo }: { movimientos: Movimiento[]; largoMotivo: number }) {
  const ahora = new Date();
  const saldos = saldosDespuesDeCadaUno(movimientos);
  const hayParaAnular = movimientos.some((m) => !m.anulado_en);

  return (
    <section className="flex flex-1 flex-col border-t border-renglon">
      <Cuaderno renglon="bajo">
        <div className="flex min-h-11 items-center justify-between gap-3 border-b border-renglon pr-5 pl-21.5">
          <h2 className="font-bold">Lo anotado</h2>
          {hayParaAnular && <p className="text-13 text-gris">Tocá uno para anularlo</p>}
        </div>
        {movimientos.length === 0 ? (
          <p className="border-b border-renglon py-5 pr-5 pl-21.5">Todavía no hay nada anotado.</p>
        ) : (
          <ol aria-label="Movimientos">
            {movimientos.map((m) => {
              const { titulo, detalle } = describirMovimiento(m, saldos.get(m.id));
              const { dia, anio } = fechaCorta(m.fecha, ahora);
              const monto = formatearPesos(m.monto_centavos);
              return (
                <RenglonMovimiento
                  key={m.id}
                  id={m.id}
                  dia={dia}
                  anio={anio}
                  titulo={titulo}
                  detalle={detalle}
                  monto={`${m.tipo === "fiado" ? "+" : "−"}\u00a0${monto}`}
                  esPago={m.tipo === "pago"}
                  anulacion={m.anulado_en ? `Anulado: ${m.motivo_anulacion}` : null}
                  resumen={`${m.tipo === "fiado" ? "Fiado" : "Pago"} de ${monto}`}
                  fechaCompleta={formatearFecha(m.fecha)}
                  largoMotivo={largoMotivo}
                />
              );
            })}
          </ol>
        )}
      </Cuaderno>
    </section>
  );
}
