import "server-only";
import { cache } from "react";
import { crearClienteServidor } from "../supabase/servidor";
import { exigirKiosco } from "./kioscos";
import { aCentavos } from "../montos";
import { ordenarPorDeuda } from "../saldos";

// Datos de los clientes (las personas a las que se les fía).
// Todo pasa por la seguridad por fila (RLS): cada usuario solo ve y cambia su propio kiosco.

export const LARGO_MAXIMO_NOMBRE_CLIENTE = 80;
export const LARGO_MAXIMO_TELEFONO = 30;
export const LARGO_MAXIMO_NOTA_CLIENTE = 300;

export type Cliente = {
  id: string;
  nombre: string;
  telefono: string | null;
  nota: string | null;
  activo: boolean;
};

export type ClienteConSaldo = Cliente & { saldoCentavos: number };

export type DatosCliente = { nombre: string; telefono: string | null; nota: string | null };

// Todos los clientes del kiosco (activos y archivados) con su saldo, ordenados por mayor deuda.
// El saldo sale de la vista saldos_clientes, que lo calcula sumando los movimientos.
export const listarClientes = cache(async (): Promise<ClienteConSaldo[]> => {
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  const [clientes, saldos] = await Promise.all([
    supabase.from("clientes").select("id, nombre, telefono, nota, activo"),
    supabase.from("saldos_clientes").select("cliente_id, saldo_centavos"),
  ]);
  if (clientes.error) throw new Error(`No se pudieron leer los clientes: ${clientes.error.message}`);
  if (saldos.error) throw new Error(`No se pudieron leer los saldos: ${saldos.error.message}`);

  const saldoPorCliente = new Map(saldos.data.map((s) => [s.cliente_id as string, aCentavos(s.saldo_centavos)]));
  return ordenarPorDeuda(
    clientes.data.map((c) => ({ ...(c as Cliente), saldoCentavos: saldoPorCliente.get(c.id) ?? 0 })),
  );
});

// Un cliente del kiosco, o null si no existe (o es de otro kiosco: la RLS no lo deja ver).
export const obtenerCliente = cache(async (id: string): Promise<Cliente | null> => {
  if (!esUuid(id)) return null;
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("clientes")
    .select("id, nombre, telefono, nota, activo")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el cliente: ${error.message}`);
  return data;
});

export async function crearCliente(datos: DatosCliente): Promise<string> {
  const kiosco = await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("clientes")
    .insert({ kiosco_id: kiosco.id, ...datos })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo crear el cliente: ${error.message}`);
  return data.id;
}

// Devuelve false si el cliente no existe o no es de este kiosco.
export async function editarCliente(id: string, datos: DatosCliente): Promise<boolean> {
  return actualizar(id, datos);
}

// Archivar = ocultar de la lista sin borrar nada. Se puede deshacer.
export async function cambiarArchivado(id: string, archivado: boolean): Promise<boolean> {
  return actualizar(id, { activo: !archivado });
}

async function actualizar(id: string, cambios: Partial<DatosCliente> & { activo?: boolean }): Promise<boolean> {
  if (!esUuid(id)) return false;
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("clientes").update(cambios).eq("id", id).select("id");
  if (error) throw new Error(`No se pudo guardar el cliente: ${error.message}`);
  return data.length === 1;
}

export function esUuid(texto: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(texto);
}
