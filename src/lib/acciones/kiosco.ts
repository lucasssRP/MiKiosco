"use server";

import { redirect } from "next/navigation";
import { crearMiKiosco, LARGO_MAXIMO_NOMBRE_KIOSCO } from "../datos/kioscos";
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
