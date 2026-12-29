import "server-only";
import { armarCopia, type ClienteParaCopia, type MovimientoParaCopia } from "../copia";
import { aCentavos } from "../montos";
import { crearClienteServidor } from "../supabase/servidor";
import { exigirKiosco } from "./kioscos";

const POR_TANDA = 1000; // Supabase devuelve como mucho 1000 filas por consulta.

// Pide de a tandas hasta que no quede nada. Si una falla, corta: mejor sin copia que con una incompleta.
async function leerTodo<T>(pedir: (desde: number, hasta: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const todo: T[] = [];
  while (true) {
    const { data, error } = await pedir(todo.length, todo.length + POR_TANDA - 1);
    if (error || !data) throw new Error(`No se pudo armar la copia: ${error?.message}`);
    if (data.length === 0) return todo;
    todo.push(...data);
  }
}

// Todos los clientes y movimientos del kiosco propio (la RLS no deja ver otros).
export async function obtenerCopia(): Promise<string> {
  await exigirKiosco();
  const supabase = await crearClienteServidor();
  // Primero los movimientos: así, si justo se agrega un cliente nuevo, no queda un movimiento sin su cliente.
  const movimientos = await leerTodo<MovimientoParaCopia>((desde, hasta) =>
    supabase
      .from("movimientos")
      .select("cliente_id, tipo, monto_centavos, medio_pago, nota, fecha, anulado_en, motivo_anulacion")
      .order("fecha")
      .order("id")
      .range(desde, hasta),
  );
  const clientes = await leerTodo<ClienteParaCopia>((desde, hasta) =>
    supabase
      .from("clientes")
      .select("id, nombre, telefono, nota, tope_fiado_centavos, activo")
      .order("nombre")
      .order("id")
      .range(desde, hasta),
  );
  return armarCopia(
    clientes.map((c) => ({ ...c, tope_fiado_centavos: c.tope_fiado_centavos === null ? null : aCentavos(c.tope_fiado_centavos) })),
    movimientos.map((m) => ({ ...m, monto_centavos: aCentavos(m.monto_centavos) })),
  );
}
