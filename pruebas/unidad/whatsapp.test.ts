import { test } from "node:test";
import assert from "node:assert/strict";
import { linkWhatsApp, mensajeRecordatorio, nombreParaSaludar, telefonoParaWhatsApp } from "../../src/lib/whatsapp.ts";

function numero(telefono: string) {
  const r = telefonoParaWhatsApp(telefono);
  assert.ok(r.ok, `"${telefono}" debería ser válido: ${!r.ok && r.motivo}`);
  return r.numero;
}

test("acepta las formas comunes de escribir un celular argentino", () => {
  for (const t of [
    "11 5555-0000",
    "1155550000",
    "011 5555 0000",
    "011 15 5555-0000",
    "11 15 5555 0000",
    "+54 9 11 5555-0000",
    "+54 11 5555-0000",
    "549 11 55550000",
    "0054 9 11 5555 0000",
  ]) {
    assert.equal(numero(t), "5491155550000", t);
  }
  assert.equal(numero("0351 15 555-1234"), "5493515551234"); // Córdoba
  assert.equal(numero("2954 15 55-1234"), "5492954551234"); // área de 4 cifras
  assert.equal(numero("341 555-1234"), "5493415551234"); // Rosario
});

test("sin teléfono o con uno incompleto, explica por qué", () => {
  for (const t of [null, undefined, "", "   ", "-"]) {
    const r = telefonoParaWhatsApp(t);
    assert.ok(!r.ok);
    assert.match(r.motivo, /no tiene teléfono/);
  }
  for (const t of ["5555-0000", "123", "11 5555 00000 1"]) {
    const r = telefonoParaWhatsApp(t);
    assert.ok(!r.ok, t);
    assert.match(r.motivo, /código de área/);
  }
});

test("saluda sin la aclaración que anotó el kiosquero", () => {
  assert.equal(nombreParaSaludar("Marta (la del 3°)"), "Marta");
  assert.equal(nombreParaSaludar("Juan Pérez"), "Juan Pérez");
  assert.equal(nombreParaSaludar("(el nuevo)"), "(el nuevo)"); // si no queda nada, va entero
});

const datos = {
  nombreCliente: "Juan (el del taller)",
  nombreKiosco: "Kiosco Don Pepe",
  saldoTexto: "$ 18.500",
  alias: null,
  detalle: [],
};

test("los tres tonos llevan nombre, saldo y kiosco; alias y detalle solo si se piden", () => {
  for (const tono of ["amable", "cortito", "firme"] as const) {
    const simple = mensajeRecordatorio(tono, datos);
    assert.match(simple, /^Hola Juan[,.]/);
    assert.ok(simple.includes("*$ 18.500*") && simple.includes("Kiosco Don Pepe"));
    assert.ok(!simple.includes("alias") && !simple.includes("taller"));
    const completo = mensajeRecordatorio(tono, { ...datos, alias: "don.pepe", detalle: ["• uno", "• dos"] });
    assert.ok(completo.includes("*don.pepe*") && completo.includes("• uno\n• dos"));
  }
});

test("arma el link de wa.me con el mensaje escrito", () => {
  const mensaje = mensajeRecordatorio("amable", { ...datos, alias: "don.pepe" });
  const link = linkWhatsApp("5491155550000", mensaje);
  assert.ok(link.startsWith("https://wa.me/5491155550000?text="));
  assert.equal(new URL(link).searchParams.get("text"), mensaje);
});
