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
