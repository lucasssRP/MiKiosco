"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { crearMiKiosco, guardarAlias, LARGO_MAXIMO_NOMBRE_KIOSCO } from "../datos/kioscos";
import { MENSAJE_GENERICO } from "../erroresAuth";
import type { EstadoFormulario } from "./cuenta";

export async function crearKiosco(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const valor = datos.get("nombre");
  const nombre = (typeof valor === "string" ? valor : "").trim().replace(/\s+/g, " ");
  if (!nombre) return { error: "Escribí el nombre de tu kiosco." };
  if (nombre.length > LARGO_MAXIMO_NOMBRE_KIOSCO) {
    return { error: `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE_KIOSCO} letras.` };
  }

  const resultado = await crearMiKiosco(nombre);
  if (!resultado.ok) {
    return {
      error: resultado.yaTenia
        ? "Ya tenés un kiosco creado. Cada cuenta puede tener uno solo."
        : MENSAJE_GENERICO,
    };
  }
  redirect("/");
}

export async function cambiarAlias(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const valor = datos.get("alias");
  const alias = (typeof valor === "string" ? valor : "").trim();
  if (alias && !/^[A-Za-z0-9.-]{6,20}$/.test(alias)) {
    return { error: "Un alias tiene entre 6 y 20 letras, números, puntos o guiones, sin espacios. Revisalo en la app de tu banco." };
  }
  try {
    await guardarAlias(alias || null);
  } catch (e) {
    console.error(e);
    return { error: MENSAJE_GENERICO };
  }
  revalidatePath("/", "layout");
  return { exito: alias ? "Listo, guardamos tu alias." : "Listo, borramos tu alias." };
}
