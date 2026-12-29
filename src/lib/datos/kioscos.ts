import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "../supabase/servidor";
import { exigirUsuario } from "../sesion";

export type Kiosco = { id: string; nombre: string; alias_transferencia: string | null };

export const LARGO_MAXIMO_NOMBRE_KIOSCO = 80;

// Devuelve el kiosco del usuario logueado, o null si todavía no creó uno.
// No hace falta filtrar por dueño: la seguridad por fila (RLS) solo deja ver el propio.
export const obtenerMiKiosco = cache(async (): Promise<Kiosco | null> => {
  await exigirUsuario();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("kioscos").select("id, nombre, alias_transferencia").maybeSingle();
  if (error) throw new Error(`No se pudo leer el kiosco: ${error.message}`);
  return data;
});

// Para páginas que necesitan un kiosco: si todavía no lo creó, lo manda a la bienvenida.
export async function exigirKiosco(): Promise<Kiosco> {
  const kiosco = await obtenerMiKiosco();
  if (!kiosco) redirect("/bienvenida");
  return kiosco;
}

export type ResultadoCrearKiosco = { ok: true } | { ok: false; yaTenia: boolean };

// Crea el kiosco del usuario logueado. El dueño lo pone la base (es el usuario logueado).
export async function crearMiKiosco(nombre: string): Promise<ResultadoCrearKiosco> {
  await exigirUsuario();
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("kioscos").insert({ nombre });
  if (!error) return { ok: true };
  // 23505 = la base rechazó un duplicado: este usuario ya tiene un kiosco.
  if (error.code === "23505") return { ok: false, yaTenia: true };
  console.error("No se pudo crear el kiosco:", error.code, error.message);
  return { ok: false, yaTenia: false };
}

// Guarda el alias para transferencias (o lo borra, con null). La RLS solo deja cambiar el kiosco propio.
export async function guardarAlias(alias: string | null): Promise<void> {
  const kiosco = await exigirKiosco();
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("kioscos")
    .update({ alias_transferencia: alias })
    .eq("id", kiosco.id)
    .select("id");
  if (error || data.length !== 1) throw new Error(`No se pudo guardar el alias: ${error?.message ?? "no se encontró el kiosco"}`);
}
