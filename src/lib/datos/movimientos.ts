import "server-only";
import { cache } from "react";
import { crearClienteServidor } from "../supabase/servidor";
import { exigirKiosco } from "./kioscos";
import { esUuid } from "./clientes";
import { aCentavos } from "../montos";

// La libreta: cada fiado o pago es un movimiento. No se borran ni se editan: se anulan.
// La base lo hace cumplir (trigger), y la seguridad por fila limita todo al propio kiosco.

export const LARGO_MAXIMO_NOTA_MOVIMIENTO = 200;
export const LARGO_MAXIMO_MOTIVO = 200;

export type TipoMovimiento = "fiado" | "pago";
export type MedioPago = "efectivo" | "transferencia";

export type Movimiento = {
  id: string;
  tipo: TipoMovimiento;
  monto_centavos: number;
  nota: string | null;
  medio_pago: MedioPago | null; // Solo en pagos. Vacío en los anteriores a esta versión.
  fecha: string;
  anulado_en: string | null;
  motivo_anulacion: string | null;
};

// Movimientos de un cliente, del más nuevo al más viejo.
export const listarMovimientos = cache(async (clienteId: string): Promise<Movimiento[]> => {
  if (!esUuid(clienteId)) return [];
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("movimientos")
    .select("id, tipo, monto_centavos, nota, medio_pago, fecha, anulado_en, motivo_anulacion")
    .eq("cliente_id", clienteId)
    .order("fecha", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(`No se pudieron leer los movimientos: ${error.message}`);
  return data.map((m) => ({ ...(m as Movimiento), monto_centavos: aCentavos(m.monto_centavos) }));
});

export type NuevoMovimiento = {
  clienteId: string;
  tipo: TipoMovimiento;
  montoCentavos: number;
  nota: string | null;
  medioPago: MedioPago | null; // Solo en pagos.
};

// Anota un fiado o un pago. La fecha la pone la base (ahora).
export async function anotarMovimiento(m: NuevoMovimiento): Promise<void> {
  const kiosco = await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("movimientos").insert({
    kiosco_id: kiosco.id,
    cliente_id: m.clienteId,
    tipo: m.tipo,
    monto_centavos: m.montoCentavos,
    nota: m.nota,
    medio_pago: m.medioPago,
  });
  if (error) throw new Error(`No se pudo anotar el movimiento: ${error.message}`);
}

// Anula un movimiento con su motivo. La base pone la hora y no deja deshacerlo.
// Devuelve false si el movimiento no existe, es de otro kiosco o ya estaba anulado.
export async function anularMovimiento(id: string, motivo: string): Promise<boolean> {
  if (!esUuid(id)) return false;
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("movimientos")
    .update({ motivo_anulacion: motivo, anulado_en: new Date().toISOString() })
    .eq("id", id)
    .is("anulado_en", null)
    .select("id");
  if (error) throw new Error(`No se pudo anular el movimiento: ${error.message}`);
  return data.length === 1;
}
