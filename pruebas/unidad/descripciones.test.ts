import { test } from "node:test";
import assert from "node:assert/strict";
import { describirMovimiento } from "../../src/lib/descripciones.ts";

test("describe fiados y pagos en palabras simples", () => {
  const fiado = { tipo: "fiado", nota: null, medio_pago: null } as const;
  const pago = { tipo: "pago", nota: null, medio_pago: "efectivo" } as const;
  assert.deepEqual(describirMovimiento({ ...fiado, nota: "Pan" }, 100), { titulo: "Pan", detalle: "Fiado" });
  assert.deepEqual(describirMovimiento(fiado, 100), { titulo: "Fiado", detalle: null });
  assert.deepEqual(describirMovimiento(pago, 100), { titulo: "Pagó en efectivo", detalle: "Pago" });
  assert.deepEqual(describirMovimiento({ ...pago, medio_pago: "transferencia" }, 0), {
    titulo: "Pagó todo",
    detalle: "Pago por transferencia",
  });
  assert.deepEqual(describirMovimiento({ ...pago, nota: "Seña" }, 0), { titulo: "Seña", detalle: "Pago en efectivo" });
  // Pagos anotados antes de que existiera el medio de pago.
  assert.deepEqual(describirMovimiento({ ...pago, medio_pago: null }, 100), { titulo: "Pago", detalle: null });
});
