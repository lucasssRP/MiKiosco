import { leerConfigSupabase } from "./configSupabase";

export type ResultadoConexion = { ok: true } | { ok: false; motivo: string };

// Le pregunta a Supabase "¿estás andando?" usando nuestra clave pública.
// No necesita tablas: usa el chequeo de salud del servicio de usuarios.
export async function verificarConexion(): Promise<ResultadoConexion> {
  const config = leerConfigSupabase();
  if (!config) {
    return {
      ok: false,
      motivo: "Faltan las claves. Revisá que exista el archivo .env.local con los dos valores.",
    };
  }

  try {
    const respuesta = await fetch(`${config.url}/auth/v1/health`, {
      headers: { apikey: config.clavePublica },
      cache: "no-store",
    });
    if (respuesta.ok) return { ok: true };
    if (respuesta.status === 401 || respuesta.status === 403) {
      return { ok: false, motivo: "Supabase rechazó la clave. Revisá la publishable key en .env.local." };
    }
    return { ok: false, motivo: `Supabase respondió con un error (código ${respuesta.status}).` };
  } catch {
    return {
      ok: false,
      motivo: "No se pudo llegar a Supabase. Revisá la Project URL en .env.local y tu conexión a internet.",
    };
  }
}
