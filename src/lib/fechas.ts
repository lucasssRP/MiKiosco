// Fechas siempre en hora de Argentina, aunque el servidor esté en otro país.
const ZONA = "America/Argentina/Buenos_Aires";

const formato = new Intl.DateTimeFormat("es-AR", {
  timeZone: ZONA,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

// "2026-12-14T23:20:00Z" → "14/12/2026 20:20"
export function formatearFecha(iso: string): string {
  return formato.format(new Date(iso)).replace(",", "");
}

// Desde cuántos días sin pagar un cliente se marca en rojo.
export const DIAS_DE_ATRASO = 30;

// Día, mes y año en Argentina.
const partes = new Intl.DateTimeFormat("en-US", { timeZone: ZONA, day: "numeric", month: "numeric", year: "numeric" });
function diaArgentino(fecha: Date) {
  const valor = (tipo: string) => Number(partes.formatToParts(fecha).find((p) => p.type === tipo)!.value);
  return { dia: valor("day"), mes: valor("month"), anio: valor("year") };
}

// Días de calendario entre una fecha y hoy: algo de anoche es de hace 1 día, aunque pasen pocas horas.
export function diasDesde(iso: string, ahora: Date): number {
  const numeroDeDia = (fecha: Date) => {
    const { dia, mes, anio } = diaArgentino(fecha);
    return Date.UTC(anio, mes - 1, dia) / 86_400_000;
  };
  return Math.max(0, numeroDeDia(ahora) - numeroDeDia(new Date(iso)));
}

// 0 → "hoy", 1 → "ayer", 5 → "hace 5 días"
export function textoHaceDias(dias: number): string {
  if (dias === 0) return "hoy";
  if (dias === 1) return "ayer";
  return `hace ${dias} días`;
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// "26 dic" y el año solo si no es el actual, para el margen del cuaderno.
export function fechaCorta(iso: string, ahora: Date): { dia: string; anio: number | null } {
  const { dia, mes, anio } = diaArgentino(new Date(iso));
  return { dia: `${dia} ${MESES[mes - 1]}`, anio: anio === diaArgentino(ahora).anio ? null : anio };
}

// "2026-12-29", para el nombre de un archivo.
export function fechaParaArchivo(fecha: Date): string {
  const { dia, mes, anio } = diaArgentino(fecha);
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}
