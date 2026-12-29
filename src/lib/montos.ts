// Montos: la base guarda pesos en centavos (números enteros). Acá se convierten
// de lo que escribe el usuario a centavos, y de centavos a texto para mostrar.
// Este archivo no importa nada: así se puede probar solo (ver pruebas/unidad).

// Tope para frenar errores de tipeo (por ejemplo, un cero de más): $ 10.000.000.
export const MONTO_MAXIMO_CENTAVOS = 10_000_000 * 100;

export type ResultadoMonto = { ok: true; centavos: number } | { ok: false; error: string };

// Convierte lo que escribió el usuario ("18.500", "18500", "$ 1.234,50", "99,9") a centavos.
// Formato argentino: el punto separa miles y la coma separa los centavos.
// Si no hay coma, un punto seguido de 1 o 2 cifras al final se toma como centavos ("1500.5").
export function textoACentavos(texto: string): ResultadoMonto {
  const limpio = texto.replace(/\$/g, "").replace(/\s+/g, "");
  if (!limpio) return { ok: false, error: "Escribí el monto." };

  let enteros: string;
  let decimales = "";

  if (limpio.includes(",")) {
    const partes = limpio.split(",");
    if (partes.length !== 2) return { ok: false, error: "El monto no se entiende. Escribilo así: 18.500 o 18500,50" };
    [enteros, decimales] = partes;
    if (/\./.test(enteros) && !/^\d{1,3}(\.\d{3})+$/.test(enteros)) {
      return { ok: false, error: "El monto no se entiende. Escribilo así: 18.500 o 18500,50" };
    }
    enteros = enteros.replace(/\./g, "");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpio)) {
    enteros = limpio.replace(/\./g, ""); // "18.500" → 18500 pesos
  } else if (/^(\d+|\d{1,3}(\.\d{3})+)\.\d{1,2}$/.test(limpio)) {
    const corte = limpio.lastIndexOf("."); // "1500.5" y "1.500.5" → 1500,50
    enteros = limpio.slice(0, corte).replace(/\./g, "");
    decimales = limpio.slice(corte + 1);
  } else {
    enteros = limpio;
  }

  if (enteros === "") enteros = "0";
  if (!/^\d+$/.test(enteros) || !/^\d{0,2}$/.test(decimales)) {
    return { ok: false, error: "El monto no se entiende. Escribilo así: 18.500 o 18500,50" };
  }
  if (enteros.length > 12) return { ok: false, error: "El monto es demasiado grande." };

  const centavos = Number(enteros) * 100 + Number(decimales.padEnd(2, "0"));
  if (centavos <= 0) return { ok: false, error: "El monto tiene que ser mayor que cero." };
  if (centavos > MONTO_MAXIMO_CENTAVOS) {
    return { ok: false, error: `El monto máximo es ${formatearPesos(MONTO_MAXIMO_CENTAVOS)}. Revisá si sobra un cero.` };
  }
  return { ok: true, centavos };
}

// Muestra centavos como pesos con formato argentino: 1850000 → "$ 18.500", 150 → "$ 1,50".
// Los centavos solo se muestran si hay. Los negativos llevan el signo adelante: "-$ 500".
// El espacio después del $ es "duro" (\u00a0): así el signo y el número nunca quedan en dos renglones.
export function formatearPesos(centavos: number): string {
  if (!Number.isSafeInteger(centavos)) throw new Error(`Monto inválido: ${centavos}`);
  const signo = centavos < 0 ? "-" : "";
  const absoluto = Math.abs(centavos);
  const pesos = Math.floor(absoluto / 100);
  const resto = absoluto % 100;
  const miles = String(pesos).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimales = resto ? `,${String(resto).padStart(2, "0")}` : "";
  return `${signo}$\u00a0${miles}${decimales}`;
}

// La base devuelve los bigint como número o como texto según el caso: siempre a número entero.
export function aCentavos(valor: number | string | null | undefined): number {
  const numero = typeof valor === "string" ? Number(valor) : (valor ?? 0);
  if (!Number.isSafeInteger(numero)) throw new Error(`Monto inválido recibido de la base: ${valor}`);
  return numero;
}

// ---------------------------------------------------------------------
// Escribir un monto con el teclado de la pantalla o con el de la computadora.
// El texto se guarda sin el signo $ y con los puntos ya puestos: "18.500".
// ---------------------------------------------------------------------

const CIFRAS_MAXIMAS = 9; // Alcanza y sobra para el monto máximo.

function ponerPuntos(cifras: string): string {
  return cifras.replace(/\D/g, "").replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function estaBienAgrupado(texto: string): boolean {
  return /^(\d*|\d{1,3}(\.\d{3})+)$/.test(texto);
}

// ¿Es el mismo texto con una sola letra agregada o borrada? (O sea: se tocó una tecla, no se pegó algo.)
function difierenEnUnaLetra(a: string, b: string): boolean {
  const [corto, largo] = a.length < b.length ? [a, b] : [b, a];
  if (largo.length !== corto.length + 1) return false;
  let i = 0;
  while (i < corto.length && corto[i] === largo[i]) i++;
  return corto.slice(i) === largo.slice(i + 1);
}

// Acomoda los puntos mientras se escribe. Si algo es dudoso (letras, un punto escrito a mano
// que puede ser de miles o de centavos, algo pegado raro) lo deja como está, para no cambiar
// el monto sin avisar: al guardar, textoACentavos lo entiende o muestra un error.
export function acomodarMonto(anterior: string, nuevo: string): string {
  const texto = nuevo.replace(/[$\s]/g, "");
  if (/[^\d.,]/.test(texto)) return texto;
  if (texto.includes(",")) {
    const [enteros, ...resto] = texto.split(",");
    const sePuede = resto.length === 1 && (estaBienAgrupado(enteros) || anterior.includes(","));
    return sePuede ? `${ponerPuntos(enteros)},${resto[0]}` : texto;
  }
  if (estaBienAgrupado(texto)) return ponerPuntos(texto);
  const unaTecla = difierenEnUnaLetra(texto, anterior);
  const escribioPunto = texto.split(".").length > anterior.split(".").length;
  return unaTecla && !escribioPunto && estaBienAgrupado(anterior) ? ponerPuntos(texto) : texto;
}

// Teclado de la pantalla: cifras, "00" y "borrar".
export function tocarTecla(texto: string, tecla: string): string {
  if (tecla === "borrar") return acomodarMonto(texto, texto.slice(0, -1));
  const decimales = texto.split(",")[1];
  if (decimales !== undefined) return decimales.length + tecla.length > 2 ? texto : texto + tecla;
  if (!estaBienAgrupado(texto)) return texto + tecla;
  const cifras = texto.replace(/\D/g, "") + tecla;
  if (/^0*$/.test(cifras)) return ""; // Los ceros adelante no suman nada.
  return cifras.length > CIFRAS_MAXIMAS ? texto : ponerPuntos(cifras);
}

// Centavos → texto para el campo del monto, sin el signo: 1850000 → "18.500".
export function centavosATexto(centavos: number): string {
  return formatearPesos(centavos).replace(/^\$\s/, "");
}

// Botones "+ $ 500": suman a lo que ya está escrito.
export function sumarAlMonto(texto: string, centavos: number): string {
  const actual = textoACentavos(texto);
  return centavosATexto(Math.min((actual.ok ? actual.centavos : 0) + centavos, MONTO_MAXIMO_CENTAVOS));
}
