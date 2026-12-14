// Fechas siempre en hora de Argentina, aunque el servidor esté en otro país.
const formato = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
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
