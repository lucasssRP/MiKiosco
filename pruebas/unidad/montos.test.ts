import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aCentavos,
  acomodarMonto,
  centavosATexto,
  formatearPesos as formatear,
  MONTO_MAXIMO_CENTAVOS,
  sumarAlMonto,
  textoACentavos,
  tocarTecla,
} from "../../src/lib/montos.ts";

// formatearPesos usa un espacio que no se corta; acá lo cambiamos por uno común para comparar.
const formatearPesos = (c: number) => formatear(c).replace("\u00a0", " ");

function centavos(texto: string) {
  const r = textoACentavos(texto);
  assert.ok(r.ok, `"${texto}" debería ser válido, dio: ${!r.ok && r.error}`);
  return r.centavos;
}

function error(texto: string) {
  const r = textoACentavos(texto);
  assert.ok(!r.ok, `"${texto}" debería dar error`);
  return r.error;
}

test("lee montos en formato argentino y los pasa a centavos", () => {
  assert.equal(centavos("18500"), 1_850_000);
  assert.equal(centavos("18.500"), 1_850_000);
  assert.equal(centavos("$ 18.500"), 1_850_000);
  assert.equal(centavos("$18.500"), 1_850_000);
  assert.equal(centavos("1.234.567"), 123_456_700);
  assert.equal(centavos("1.234,50"), 123_450);
  assert.equal(centavos("18500,5"), 1_850_050);
  assert.equal(centavos("0,50"), 50);
  assert.equal(centavos(",75"), 75);
  assert.equal(centavos(" 700 "), 70_000);
  assert.equal(centavos("1500.5"), 150_050);
  assert.equal(centavos("1500.25"), 150_025);
  assert.equal(centavos("1.500.5"), 150_050);
  assert.equal(centavos("1"), 100);
});

test("los montos siempre son enteros (sin errores de decimales)", () => {
  for (const texto of ["0,10", "0,20", "0,30", "19,99", "1.000,01", "123,45"]) {
    assert.ok(Number.isInteger(centavos(texto)), texto);
  }
  assert.equal(centavos("0,10") + centavos("0,20"), centavos("0,30"));
});

test("rechaza montos vacíos, cero, negativos o mal escritos", () => {
  assert.match(error(""), /Escribí el monto/);
  assert.match(error("   "), /Escribí el monto/);
  assert.match(error("0"), /mayor que cero/);
  assert.match(error("0,00"), /mayor que cero/);
  for (const texto of ["-500", "abc", "12a", "1,2,3", "1,234", "1.2345", "18.50.0", "1.5000,00", "1e5"]) {
    error(texto);
  }
});

test("frena montos exagerados (un cero de más)", () => {
  assert.equal(centavos("10.000.000"), MONTO_MAXIMO_CENTAVOS);
  assert.match(error("10.000.001"), /máximo/);
  assert.match(error("999999999999999"), /demasiado grande/);
});

test("muestra los montos con formato argentino", () => {
  assert.equal(formatearPesos(1_850_000), "$ 18.500");
  assert.equal(formatearPesos(0), "$ 0");
  assert.equal(formatearPesos(100), "$ 1");
  assert.equal(formatearPesos(150), "$ 1,50");
  assert.equal(formatearPesos(5), "$ 0,05");
  assert.equal(formatearPesos(123_456_789), "$ 1.234.567,89");
  assert.equal(formatearPesos(-50_000), "-$ 500");
  assert.equal(formatearPesos(99_900), "$ 999");
  assert.equal(formatearPesos(100_000), "$ 1.000");
});

test("el signo $ y el número no se pueden cortar en dos renglones", () => {
  assert.equal(formatear(1_850_000), "$\u00a018.500");
  assert.equal(centavos(formatear(1_850_000)), 1_850_000);
});

test("ida y vuelta: lo que se muestra se vuelve a leer igual", () => {
  for (const c of [1, 99, 100, 150, 1_850_000, 123_456_789, MONTO_MAXIMO_CENTAVOS]) {
    assert.equal(centavos(formatearPesos(c)), c);
  }
});

test("convierte lo que devuelve la base a número entero", () => {
  assert.equal(aCentavos("1850000"), 1_850_000);
  assert.equal(aCentavos(150), 150);
  assert.equal(aCentavos(null), 0);
  assert.throws(() => aCentavos("1.5"));
});

const teclear = (teclas: string[], desde = "") => teclas.reduce(tocarTecla, desde);
const escribir = (texto: string, desde = "") => [...texto].reduce((t, letra) => acomodarMonto(t, t + letra), desde);

test("teclado de la pantalla: arma el monto con sus puntos", () => {
  assert.equal(teclear(["3", "6", "00"]), "3.600");
  assert.equal(teclear(["0", "00", "5"]), "5");
  assert.equal(teclear(["1", "0", "00", "00", "borrar"]), "10.000");
  assert.equal(teclear(["borrar"], "1.000"), "100");
  assert.equal(teclear(["borrar"], "5"), "");
  assert.equal(teclear(["borrar"], ""), "");
  assert.equal(teclear(["borrar", "borrar"], "10,5"), "10");
  assert.equal(teclear(["5", "0"], "10,"), "10,50");
  assert.equal(teclear(["5"], "10,50"), "10,50"); // no hay tercer decimal
  assert.equal(teclear(["1"], "999.999.999"), "999.999.999"); // tope de cifras
});

test("teclado de la computadora: pone los puntos sin cambiar el monto", () => {
  assert.equal(escribir("18500"), "18.500");
  assert.equal(escribir("$ 1250"), "1.250");
  assert.equal(acomodarMonto("15.000", "15.00"), "1.500"); // borrar la última cifra
  // Se lee lo mismo que si se hubiera escrito de una vez.
  for (const texto of ["18500", "18.500", "1.234.567", "5000,50", "1500.5", "1500.25", "1.234,50", "0,50", ",75", "99"]) {
    assert.equal(centavos(escribir(texto)), centavos(texto), texto);
    assert.equal(centavos(acomodarMonto("", texto)), centavos(texto), `pegar ${texto}`);
    assert.equal(centavos(acomodarMonto("1.500", texto)), centavos(texto), `pegar ${texto} encima`);
  }
  for (const texto of ["abc", "-500", "1,2,3", "12a"]) error(acomodarMonto("", texto));
});

test("los botones + $ suman a lo escrito", () => {
  assert.equal(sumarAlMonto("", 50_000), "500");
  assert.equal(sumarAlMonto("3.600", 200_000), "5.600");
  assert.equal(sumarAlMonto("0,50", 100_000), "1.000,50");
  assert.equal(sumarAlMonto("10.000.000", 50_000), "10.000.000");
  assert.equal(centavosATexto(1_850_050), "18.500,50");
});
