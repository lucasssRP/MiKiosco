// Cálculo del saldo de un cliente a partir de sus movimientos (el "libro").
// Regla: saldo = fiados − pagos, sin contar los anulados. No se guarda en ningún lado:
// siempre se calcula. La vista saldos_clientes de la base hace la misma cuenta.

export type MovimientoParaSaldo = {
  tipo: "fiado" | "pago";
  monto_centavos: number;
  anulado_en: string | null;
};

export type Saldo = { totalFiadoCentavos: number; totalPagadoCentavos: number; saldoCentavos: number };

export function calcularSaldo(movimientos: MovimientoParaSaldo[]): Saldo {
  let totalFiadoCentavos = 0;
  let totalPagadoCentavos = 0;
  for (const m of movimientos) {
    if (m.anulado_en) continue;
    if (m.tipo === "fiado") totalFiadoCentavos += m.monto_centavos;
    else totalPagadoCentavos += m.monto_centavos;
  }
  return { totalFiadoCentavos, totalPagadoCentavos, saldoCentavos: totalFiadoCentavos - totalPagadoCentavos };
}

// Cuánto debía el cliente justo después de cada movimiento vigente (por id).
// Recibe los movimientos como los da la base: del más nuevo al más viejo.
export function saldosDespuesDeCadaUno(movimientos: (MovimientoParaSaldo & { id: string })[]): Map<string, number> {
  const saldos = new Map<string, number>();
  let saldo = 0;
  for (const m of [...movimientos].reverse()) {
    if (m.anulado_en) continue;
    saldo += m.tipo === "fiado" ? m.monto_centavos : -m.monto_centavos;
    saldos.set(m.id, saldo);
  }
  return saldos;
}

// "Lo que te deben": suma solo los saldos positivos. Un cliente con saldo a favor
// (pagó de más) no achica lo que te deben los demás.
export function totalLoQueTeDeben(saldosCentavos: number[]): number {
  return saldosCentavos.reduce((total, saldo) => (saldo > 0 ? total + saldo : total), 0);
}

// Orden de la lista: primero el que más debe; a igual deuda, por nombre.
export function ordenarPorDeuda<T extends { nombre: string; saldoCentavos: number }>(clientes: T[]): T[] {
  return [...clientes].sort(
    (a, b) => b.saldoCentavos - a.saldoCentavos || a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }),
  );
}

// Para el buscador: sin mayúsculas ni tildes ("José" se encuentra escribiendo "jose").
export function normalizarParaBuscar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

// ¿El cliente coincide con lo buscado? Busca en el nombre y en las cifras del teléfono.
export function coincideBusqueda(cliente: { nombre: string; telefono: string | null }, busqueda: string): boolean {
  const buscado = normalizarParaBuscar(busqueda);
  if (!buscado) return true;
  if (normalizarParaBuscar(cliente.nombre).includes(buscado)) return true;
  const cifras = buscado.replace(/\D/g, "");
  return cifras.length >= 3 && (cliente.telefono ?? "").replace(/\D/g, "").includes(cifras);
}

// Aviso al fiar si el cliente se pasa de su tope, o si le falta poco (llega al 80 %).
// Es solo un aviso: el dueño decide.
export function avisoDeTope(saldoNuevoCentavos: number, topeCentavos: number | null): "pasado" | "cerca" | null {
  if (!topeCentavos) return null;
  if (saldoNuevoCentavos > topeCentavos) return "pasado";
  return saldoNuevoCentavos * 100 >= topeCentavos * 80 ? "cerca" : null;
}

// "La mitad" de la deuda, redondeada al peso (sin centavos). Nunca da cero.
export function mitadDelSaldo(saldoCentavos: number): number {
  return Math.round(saldoCentavos / 200) * 100 || saldoCentavos;
}

// Los movimientos que explican la deuda de hoy, del más viejo al más nuevo: todo lo anotado
// desde la última vez que estuvo al día. Si son muchos, los más viejos se resumen en
// `saldoAnteriorCentavos` (también si arrancó con plata a favor). Así la suma siempre da el saldo.
export function movimientosDeLaDeuda<T extends MovimientoParaSaldo>(
  movimientos: T[], // Del más nuevo al más viejo.
  maximo: number,
): { saldoAnteriorCentavos: number; movimientos: T[] } {
  const vigentes = movimientos.filter((m) => !m.anulado_en).reverse();
  let saldo = 0;
  let desde = 0;
  const saldos = vigentes.map((m, i) => {
    saldo += m.tipo === "fiado" ? m.monto_centavos : -m.monto_centavos;
    if (saldo <= 0) desde = i + 1;
    return saldo;
  });
  desde = Math.max(desde, vigentes.length - maximo);
  return { saldoAnteriorCentavos: desde > 0 ? saldos[desde - 1] : 0, movimientos: vigentes.slice(desde) };
}
