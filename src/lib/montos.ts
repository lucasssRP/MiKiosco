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
  } else if (/^\d+\.\d{1,2}$/.test(limpio)) {
    [enteros, decimales] = limpio.split("."); // "1500.5" → 1500,50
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
