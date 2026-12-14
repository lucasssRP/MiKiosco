import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { leerConfigSupabase } from "../configSupabase";

// Conexión a Supabase para usar en el servidor (páginas y acciones de formularios).
// La sesión del usuario viaja en cookies, así el servidor sabe quién está logueado.
// Hay que crear una nueva en cada pedido: nunca se comparte entre usuarios.
export async function crearClienteServidor() {
  // Primero las cookies: así, al armar la web (build), estas páginas quedan para cada pedido.
  const almacenCookies = await cookies();
  // Avisa a Next que sigue una consulta (Supabase usa la hora actual para revisar la sesión).
  await io();
  const config = leerConfigSupabase();
  if (!config) {
    throw new Error("Faltan las claves de Supabase. Copiá .env.example como .env.local y completalo.");
  }

  return createServerClient(config.url, config.clavePublica, {
    cookies: {
      getAll() {
        return almacenCookies.getAll();
      },
      setAll(cookiesNuevas) {
        try {
          cookiesNuevas.forEach(({ name, value, options }) => almacenCookies.set(name, value, options));
        } catch {
          // Las páginas no pueden escribir cookies; de renovar la sesión se encarga el proxy.
        }
      },
    },
  });
}
