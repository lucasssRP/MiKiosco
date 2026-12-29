import { test } from "node:test";
import assert from "node:assert/strict";
import { diasDesde, fechaCorta, formatearFecha, textoHaceDias } from "../../src/lib/fechas.ts";

test("muestra las fechas en hora de Argentina", () => {
  assert.equal(formatearFecha("2026-12-14T23:20:00Z"), "14/12/2026 20:20");
  assert.equal(formatearFecha("2026-01-01T02:05:00Z"), "31/12/2025 23:05");
});

test("cuenta los días por calendario argentino, no por horas", () => {
  const ahora = new Date("2026-12-29T04:00:00Z"); // 29/12 a la 1 de la mañana en Argentina
  assert.equal(diasDesde("2026-12-29T03:30:00Z", ahora), 0); // 29/12 00:30
  assert.equal(diasDesde("2026-12-29T02:30:00Z", ahora), 1); // 28/12 23:30: hace 1 hora y media, pero ayer
  assert.equal(diasDesde("2026-11-25T15:00:00Z", ahora), 34);
  assert.equal(diasDesde("2026-12-30T15:00:00Z", ahora), 0); // reloj adelantado: nunca da negativo
});

test("dice hace cuánto fue en palabras", () => {
  assert.deepEqual([0, 1, 5].map(textoHaceDias), ["hoy", "ayer", "hace 5 días"]);
});

test("fecha corta para el margen, con el año solo si no es el actual", () => {
  const ahora = new Date("2026-12-29T15:00:00Z");
  assert.deepEqual(fechaCorta("2026-12-27T01:00:00Z", ahora), { dia: "26 dic", anio: null });
  assert.deepEqual(fechaCorta("2026-01-01T02:00:00Z", ahora), { dia: "31 dic", anio: 2025 });
});
