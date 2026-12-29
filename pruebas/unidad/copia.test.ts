import { test } from "node:test";
import assert from "node:assert/strict";
import { armarCopia } from "../../src/lib/copia.ts";
import { fechaParaArchivo } from "../../src/lib/fechas.ts";

const ana = { id: "a", nombre: 'Ana "la del 3°"', telefono: "+54 11 5555-0000", nota: null, tope_fiado_centavos: 2000050, activo: true };
const beto = { id: "b", nombre: "=HYPERLINK(1)", telefono: null, nota: "a;b", tope_fiado_centavos: null, activo: false };
const fiado = {
  cliente_id: "a", tipo: "fiado" as const, monto_centavos: 1850005, medio_pago: null, nota: "Pan",
  fecha: "2026-12-14T23:20:00Z", anulado_en: "2026-12-15T23:20:00Z", motivo_anulacion: "dos veces",
};

test("la copia lleva un renglón por movimiento y también los clientes sin movimientos", () => {
  const renglones = armarCopia([ana, beto], [fiado]).split("\r\n");
  assert.equal(renglones.length, 4); // título, Ana, Beto y el final vacío
  assert.ok(renglones[0].startsWith('\ufeff"Cliente";'));
  assert.equal(
    renglones[1],
    `"Ana ""la del 3°""";"'+54 11 5555-0000";"";20000,50;No;14/12/2026 20:20;Fiado;18500,05;"";"Pan";15/12/2026 20:20;"dos veces"`,
  );
});

test("la copia no deja que Excel ejecute un nombre como si fuera una fórmula", () => {
  assert.equal(armarCopia([beto], []).split("\r\n")[1], `"'=HYPERLINK(1)";"";"a;b";;Sí;;;;;;;`);
});

test("el nombre del archivo usa el día de Argentina", () => {
  assert.equal(fechaParaArchivo(new Date("2027-01-01T02:00:00Z")), "2026-12-31");
});
