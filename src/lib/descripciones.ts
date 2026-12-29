import { fechaCorta } from "./fechas.ts";
import { formatearPesos } from "./montos.ts";

// Cómo se lee un movimiento en la cuenta del cliente: un título y, abajo, un detalle.

type MovimientoParaDescribir = {
  tipo: "fiado" | "pago";
  nota: string | null;
  medio_pago: "efectivo" | "transferencia" | null;
};

const MEDIOS = { efectivo: "en efectivo", transferencia: "por transferencia" };

// saldoLuegoCentavos: cuánto quedó debiendo después de este movimiento (undefined si está anulado).
export function describirMovimiento(
  { tipo, nota, medio_pago }: MovimientoParaDescribir,
  saldoLuegoCentavos?: number,
): { titulo: string; detalle: string | null } {
  if (tipo === "fiado") return nota ? { titulo: nota, detalle: "Fiado" } : { titulo: "Fiado", detalle: null };
  const medio = medio_pago ? ` ${MEDIOS[medio_pago]}` : "";
  if (nota) return { titulo: nota, detalle: `Pago${medio}` };
  if (saldoLuegoCentavos === 0) return { titulo: "Pagó todo", detalle: `Pago${medio}` };
  return medio ? { titulo: `Pagó${medio}`, detalle: "Pago" } : { titulo: "Pago", detalle: null };
}

type MovimientoParaMensaje = MovimientoParaDescribir & { monto_centavos: number; fecha: string };

// "Detalle de lo que llevó" para el mensaje de WhatsApp, un renglón por movimiento.
export function detalleParaMensaje(
  { saldoAnteriorCentavos, movimientos }: { saldoAnteriorCentavos: number; movimientos: MovimientoParaMensaje[] },
  ahora: Date,
): string[] {
  const renglones = movimientos.map((m) => {
    const { dia, anio } = fechaCorta(m.fecha, ahora);
    const monto = formatearPesos(m.monto_centavos);
    const texto = m.nota ?? (m.tipo === "fiado" ? "Fiado" : describirMovimiento(m).titulo);
    return `• ${dia}${anio ? ` ${anio}` : ""}: ${texto}, ${m.tipo === "pago" ? "−" : ""}${monto}`;
  });
  if (saldoAnteriorCentavos > 0) renglones.unshift(`• De antes: ${formatearPesos(saldoAnteriorCentavos)}`);
  if (saldoAnteriorCentavos < 0) renglones.unshift(`• Tenías a favor: −${formatearPesos(-saldoAnteriorCentavos)}`);
  return renglones;
}
