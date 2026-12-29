"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  cambiarArchivado,
  crearCliente,
  editarCliente,
  LARGO_MAXIMO_NOMBRE_CLIENTE,
  LARGO_MAXIMO_NOTA_CLIENTE,
  LARGO_MAXIMO_TELEFONO,
  type DatosCliente,
} from "../datos/clientes";
import { MENSAJE_GENERICO } from "../erroresAuth";
import { textoACentavos } from "../montos";
import type { EstadoFormulario } from "./cuenta";

// Acciones de los formularios de clientes. Corren en el servidor; la sesión y el kiosco
// se verifican en la capa de datos, y la base (RLS) vuelve a controlar todo.

function texto(datos: FormData, campo: string) {
  const valor = datos.get(campo);
  return (typeof valor === "string" ? valor : "").trim().replace(/\s+/g, " ");
}

// Un monto que se puede dejar vacío (null).
function montoOpcional(datos: FormData, campo: string, etiqueta: string) {
  const escrito = texto(datos, campo);
  if (!escrito) return { ok: true, centavos: null } as const;
  const monto = textoACentavos(escrito);
  return monto.ok ? monto : ({ ok: false, error: `${etiqueta}: ${monto.error}` } as const);
}

type ClienteLeido = { ok: true; cliente: DatosCliente; deudaCentavos: number | null };

function leerCliente(datos: FormData): ClienteLeido | { ok: false; error: string } {
  const nombre = texto(datos, "nombre");
  const telefono = texto(datos, "telefono");
  const nota = texto(datos, "nota");
  if (!nombre) return { ok: false, error: "Escribí el nombre o apodo del cliente." };
  if (nombre.length > LARGO_MAXIMO_NOMBRE_CLIENTE) {
    return { ok: false, error: `El nombre puede tener hasta ${LARGO_MAXIMO_NOMBRE_CLIENTE} letras.` };
  }
  if (telefono.length > LARGO_MAXIMO_TELEFONO) return { ok: false, error: "El teléfono es demasiado largo." };
  if (telefono && !/^[\d\s+()-]+$/.test(telefono)) {
    return { ok: false, error: "El teléfono solo puede tener números, espacios, guiones y el signo +." };
  }
  if (nota.length > LARGO_MAXIMO_NOTA_CLIENTE) {
    return { ok: false, error: `La nota puede tener hasta ${LARGO_MAXIMO_NOTA_CLIENTE} letras.` };
  }
  const tope = montoOpcional(datos, "tope", "Hasta cuánto le fiás");
  if (!tope.ok) return tope;
  const deuda = montoOpcional(datos, "deuda", "Deuda del cuaderno");
  if (!deuda.ok) return deuda;
  return {
    ok: true,
    cliente: { nombre, telefono: telefono || null, nota: nota || null, tope_fiado_centavos: tope.centavos },
    deudaCentavos: deuda.centavos,
  };
}

export async function guardarCliente(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const leido = leerCliente(datos);
  if (!leido.ok) return { error: leido.error };
  const id = texto(datos, "id");

  let destino: string;
  try {
    if (id) {
      if (!(await editarCliente(id, leido.cliente))) return { error: "No encontramos ese cliente." };
      destino = `/clientes/${id}`;
    } else {
      destino = `/clientes/${await crearCliente(leido.cliente, leido.deudaCentavos)}`;
    }
  } catch (e) {
    console.error(e);
    return { error: MENSAJE_GENERICO };
  }
  revalidatePath("/", "layout");
  redirect(destino);
}

export async function archivarCliente(datos: FormData) {
  await cambiarYVolver(datos, true);
}

export async function desarchivarCliente(datos: FormData) {
  await cambiarYVolver(datos, false);
}

async function cambiarYVolver(datos: FormData, archivado: boolean) {
  const id = texto(datos, "id");
  await cambiarArchivado(id, archivado);
  revalidatePath("/", "layout");
  redirect(`/clientes/${id}`);
}
