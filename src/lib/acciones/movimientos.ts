"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { obtenerCliente } from "../datos/clientes";
import {
  anotarMovimiento,
  anularMovimiento,
  LARGO_MAXIMO_MOTIVO,
  LARGO_MAXIMO_NOTA_MOVIMIENTO,
  type MedioPago,
} from "../datos/movimientos";
import { MENSAJE_GENERICO } from "../erroresAuth";
import { textoACentavos } from "../montos";

// Acciones de la libreta: anotar un fiado, registrar un pago y anular.

export type EstadoMovimiento = { error?: string; exito?: string };

function texto(datos: FormData, campo: string) {
  const valor = datos.get(campo);
  return (typeof valor === "string" ? valor : "").trim().replace(/\s+/g, " ");
}

export async function anotar(_anterior: EstadoMovimiento, datos: FormData): Promise<EstadoMovimiento> {
  const tipo = texto(datos, "tipo");
  if (tipo !== "fiado" && tipo !== "pago") return { error: MENSAJE_GENERICO };
  const medio = texto(datos, "medio_pago");
  if (tipo === "pago" && medio !== "efectivo" && medio !== "transferencia") return { error: "Elegí cómo te paga." };
  const monto = textoACentavos(texto(datos, "monto"));
  if (!monto.ok) return { error: monto.error };
  const nota = texto(datos, "nota");
  if (nota.length > LARGO_MAXIMO_NOTA_MOVIMIENTO) {
    return { error: `La nota puede tener hasta ${LARGO_MAXIMO_NOTA_MOVIMIENTO} letras.` };
  }

  const cliente = await obtenerCliente(texto(datos, "cliente_id"));
  if (!cliente) return { error: "No encontramos ese cliente." };
  if (!cliente.activo) return { error: "Este cliente está archivado. Volvé a activarlo para anotarle algo." };

  try {
    await anotarMovimiento({
      clienteId: cliente.id,
      tipo,
      montoCentavos: monto.centavos,
      nota: nota || null,
      medioPago: tipo === "pago" ? (medio as MedioPago) : null,
    });
  } catch (e) {
    console.error(e);
    return { error: MENSAJE_GENERICO };
  }
  revalidatePath("/", "layout");
  redirect(`/clientes/${cliente.id}`); // A la cuenta, donde se ve lo recién anotado y el saldo nuevo.
}

export async function anular(_anterior: EstadoMovimiento, datos: FormData): Promise<EstadoMovimiento> {
  const motivo = texto(datos, "motivo");
  if (!motivo) return { error: "Escribí por qué lo anulás (por ejemplo: “lo anoté dos veces”)." };
  if (motivo.length > LARGO_MAXIMO_MOTIVO) return { error: `El motivo puede tener hasta ${LARGO_MAXIMO_MOTIVO} letras.` };

  let anulado: boolean;
  try {
    anulado = await anularMovimiento(texto(datos, "movimiento_id"), motivo);
  } catch (e) {
    console.error(e);
    return { error: MENSAJE_GENERICO };
  }
  if (!anulado) return { error: "No se pudo anular: puede que ya estuviera anulado. Recargá la página." };
  revalidatePath("/", "layout");
  return { exito: "Movimiento anulado." };
}
