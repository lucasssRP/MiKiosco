import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "./supabase/servidor";

export type Usuario = { id: string; email: string };

// Devuelve el usuario logueado, o null si no ingresó.
// getClaims() verifica la firma del token de sesión: no se puede falsificar desde el navegador.
// cache() hace que se consulte una sola vez por pedido, aunque lo usen varias partes de la página.
export const obtenerUsuario = cache(async (): Promise<Usuario | null> => {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  return { id: data.claims.sub, email: String(data.claims.email ?? "") };
});

// Para páginas privadas: si no ingresó, lo manda a "Ingresar".
export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/ingresar");
  return usuario;
}
