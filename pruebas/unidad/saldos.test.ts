import { test } from "node:test";
import assert from "node:assert/strict";
import {
  avisoDeTope,
  calcularSaldo,
  coincideBusqueda,
  mitadDelSaldo,
  movimientosDeLaDeuda,
  ordenarPorDeuda,
  saldosDespuesDeCadaUno,
  totalLoQueTeDeben,
  type MovimientoParaSaldo,
} from "../../src/lib/saldos.ts";

const fiado = (monto: number, anulado = false): MovimientoParaSaldo => ({
  tipo: "fiado",
  monto_centavos: monto,
  anulado_en: anulado ? "2026-12-14T10:00:00Z" : null,
});
const pago = (monto: number, anulado = false): MovimientoParaSaldo => ({ ...fiado(monto, anulado), tipo: "pago" });

test("sin movimientos el saldo es cero", () => {
  assert.deepEqual(calcularSaldo([]), { totalFiadoCentavos: 0, totalPagadoCentavos: 0, saldoCentavos: 0 });
});

test("saldo = fiados − pagos, sin contar anulados (mismo caso que las pruebas de la base)", () => {
  // Juan: fía 1500 + 500, paga 700; un fiado de 300 y un pago de 200 se anulan... (acá solo el fiado)
  const movimientos = [fiado(150000), fiado(50000), pago(70000), fiado(30000, true), pago(20000)];
  assert.deepEqual(calcularSaldo(movimientos), {
    totalFiadoCentavos: 200000,
    totalPagadoCentavos: 90000,
    saldoCentavos: 110000,
  });
});

test("un pago anulado vuelve a sumar a la deuda", () => {
  assert.equal(calcularSaldo([fiado(100000), pago(100000)]).saldoCentavos, 0);
  assert.equal(calcularSaldo([fiado(100000), pago(100000, true)]).saldoCentavos, 100000);
});

test("si paga de más queda saldo a favor (negativo)", () => {
  assert.equal(calcularSaldo([fiado(50000), pago(80000)]).saldoCentavos, -30000);
});

test("'Lo que te deben' suma solo las deudas, no los saldos a favor", () => {
  assert.equal(totalLoQueTeDeben([]), 0);
  assert.equal(totalLoQueTeDeben([1850000, 0, -30000, 150]), 1850150);
});

test("ordena por mayor deuda y, a igual deuda, por nombre", () => {
  const ordenados = ordenarPorDeuda([
    { nombre: "Zulema", saldoCentavos: 0 },
    { nombre: "ana", saldoCentavos: 500 },
    { nombre: "Beto", saldoCentavos: 90000 },
    { nombre: "Álvaro", saldoCentavos: 0 },
    { nombre: "Carla", saldoCentavos: -100 },
  ]);
  assert.deepEqual(
    ordenados.map((c) => c.nombre),
    ["Beto", "ana", "Álvaro", "Zulema", "Carla"],
  );
});

test("el buscador ignora mayúsculas y tildes, y busca por teléfono", () => {
  const jose = { nombre: "José Pérez", telefono: "11 5555-0000" };
  assert.ok(coincideBusqueda(jose, ""));
  assert.ok(coincideBusqueda(jose, "jose"));
  assert.ok(coincideBusqueda(jose, "PEREZ"));
  assert.ok(coincideBusqueda(jose, "  pér "));
  assert.ok(coincideBusqueda(jose, "5555"));
  assert.ok(coincideBusqueda(jose, "5555-00"));
  assert.ok(!coincideBusqueda(jose, "maria"));
  assert.ok(!coincideBusqueda(jose, "11")); // muy pocas cifras para buscar por teléfono
  assert.ok(!coincideBusqueda({ nombre: "Sin tel", telefono: null }, "5555"));
});

test("saldo después de cada movimiento, sin contar los anulados", () => {
  const movimientos = [
    { id: "d", ...pago(70000) },
    { id: "c", ...fiado(99999, true) },
    { id: "b", ...fiado(20000) },
    { id: "a", ...fiado(50000) },
  ]; // del más nuevo al más viejo
  assert.deepEqual([...saldosDespuesDeCadaUno(movimientos)], [["a", 50000], ["b", 70000], ["d", 0]]);
});

test("avisa si se pasa del tope o si está por pasarse", () => {
  assert.equal(avisoDeTope(100000, null), null);
  assert.equal(avisoDeTope(1599999, 2000000), null);
  assert.equal(avisoDeTope(1600000, 2000000), "cerca");
  assert.equal(avisoDeTope(2000000, 2000000), "cerca");
  assert.equal(avisoDeTope(2000001, 2000000), "pasado");
});

test("la mitad de la deuda, en pesos enteros", () => {
  assert.equal(mitadDelSaldo(1850000), 925000);
  assert.equal(mitadDelSaldo(100100), 50100); // $ 1.001 → $ 501
  assert.equal(mitadDelSaldo(50), 50);
});

test("movimientos que explican la deuda: desde la última vez que estuvo al día", () => {
  const [a, b, c, d, e] = [fiado(1000), pago(1200), fiado(5000), fiado(700, true), pago(2000)];
  const deudas = [e, d, c, b, a]; // del más nuevo al más viejo
  // Arrancó con 200 a favor, llevó 5000 y pagó 2000: debe 2800. El anulado no aparece.
  assert.deepEqual(movimientosDeLaDeuda(deudas, 20), { saldoAnteriorCentavos: -200, movimientos: [c, e] });
  assert.deepEqual(movimientosDeLaDeuda(deudas, 1), { saldoAnteriorCentavos: 4800, movimientos: [e] });
  assert.deepEqual(movimientosDeLaDeuda([], 20), { saldoAnteriorCentavos: 0, movimientos: [] });
  assert.deepEqual(movimientosDeLaDeuda([a], 20), { saldoAnteriorCentavos: 0, movimientos: [a] });
});
