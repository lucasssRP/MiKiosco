import { test } from "node:test";
import assert from "node:assert/strict";
import { describirMovimiento, detalleParaMensaje } from "../../src/lib/descripciones.ts";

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

test("detalle para el mensaje de WhatsApp", () => {
  const base = { nota: null, medio_pago: null, fecha: "2026-12-26T15:00:00Z", monto_centavos: 420000 };
  const renglones = detalleParaMensaje(
    {
      saldoAnteriorCentavos: 100000,
      movimientos: [
        { ...base, tipo: "fiado", nota: "Pan y leche" },
        { ...base, tipo: "fiado" },
        { ...base, tipo: "pago", medio_pago: "efectivo" },
      ],
    },
    new Date("2026-12-29T15:00:00Z"),
  ).map((r) => r.replaceAll("\u00a0", " "));
  assert.deepEqual(renglones, [
    "• De antes: $ 1.000",
    "• 26 dic: Pan y leche, $ 4.200",
    "• 26 dic: Fiado, $ 4.200",
    "• 26 dic: Pagó en efectivo, −$ 4.200",
  ]);
});
