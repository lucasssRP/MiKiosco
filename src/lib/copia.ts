import { formatearFecha } from "./fechas.ts";

// Copia de la libreta en formato CSV (una planilla que abre Excel).
// Lógica pura, sin conexión a la base: se prueba en pruebas/unidad/copia.test.ts.

export type ClienteParaCopia = {
  id: string;
  nombre: string;
  telefono: string | null;
  nota: string | null;
  tope_fiado_centavos: number | null;
  activo: boolean;
};

export type MovimientoParaCopia = {
  cliente_id: string;
  tipo: "fiado" | "pago";
  monto_centavos: number;
  medio_pago: string | null;
  nota: string | null;
  fecha: string;
  anulado_en: string | null;
  motivo_anulacion: string | null;
};

const COLUMNAS = [
  "Cliente", "Teléfono", "Nota del cliente", "Tope de fiado", "Archivado",
  "Fecha", "Tipo", "Monto", "Medio de pago", "Nota", "Anulado el", "Motivo de la anulación",
];

// Un texto que empieza con = + - @ Excel lo toma como una fórmula y la ejecuta.
// Con un apóstrofo adelante queda como texto común.
function celda(valor: string | null): string {
  const texto = valor ?? "";
  const seguro = /^\s*[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replace(/"/g, '""')}"`;
}

// Centavos → "18500,50", para que Excel en español lo lea como número.
function plata(centavos: number | null): string {
  if (centavos === null) return "";
  return `${Math.floor(centavos / 100)},${String(centavos % 100).padStart(2, "0")}`;
}

// Un renglón por movimiento, con los datos de su cliente. Los clientes sin movimientos llevan un renglón solo.
export function armarCopia(clientes: ClienteParaCopia[], movimientos: MovimientoParaCopia[]): string {
  const porCliente = new Map<string, MovimientoParaCopia[]>();
  for (const m of movimientos) {
    const lista = porCliente.get(m.cliente_id);
    if (lista) lista.push(m);
    else porCliente.set(m.cliente_id, [m]);
  }

  const renglones = [COLUMNAS.map(celda)];
  for (const c of clientes) {
    const datos = [celda(c.nombre), celda(c.telefono), celda(c.nota), plata(c.tope_fiado_centavos), c.activo ? "No" : "Sí"];
    const suyos = porCliente.get(c.id) ?? [];
    if (suyos.length === 0) renglones.push([...datos, "", "", "", "", "", "", ""]);
    for (const m of suyos) {
      renglones.push([
        ...datos,
        formatearFecha(m.fecha),
        m.tipo === "fiado" ? "Fiado" : "Pago",
        plata(m.monto_centavos),
        celda(m.medio_pago),
        celda(m.nota),
        m.anulado_en ? formatearFecha(m.anulado_en) : "",
        celda(m.motivo_anulacion),
      ]);
    }
  }
  // La marca del principio (\ufeff) hace que Excel muestre bien las tildes.
  return `\ufeff${renglones.map((r) => r.join(";")).join("\r\n")}\r\n`;
}
