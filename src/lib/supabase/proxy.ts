import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { leerConfigSupabase } from "../configSupabase";

// Páginas que se pueden ver sin haber ingresado.
const RUTAS_PUBLICAS = ["/ingresar", "/crear-cuenta", "/olvide-mi-contrasena", "/auth"];
// Páginas que no tiene sentido ver si ya ingresaste.
const RUTAS_SOLO_SIN_SESION = ["/ingresar", "/crear-cuenta"];

function empiezaCon(ruta: string, lista: string[]) {
  return lista.some((r) => ruta === r || ruta.startsWith(`${r}/`));
}

// Corre en el servidor antes de cada página:
// 1. Renueva la sesión si está por vencer (y guarda las cookies nuevas).
// 2. Si no ingresaste y la página es privada, te manda a "Ingresar".
// 3. Si ya ingresaste y vas a "Ingresar" o "Crear cuenta", te manda al inicio.
// Es un primer filtro: cada página privada vuelve a verificar la sesión, y los datos
// están protegidos por la seguridad por fila (RLS) de la base.
export async function actualizarSesion(request: NextRequest) {
  const config = leerConfigSupabase();
  if (!config) return NextResponse.next({ request });

  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.clavePublica, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesNuevas, encabezados) {
        cookiesNuevas.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        cookiesNuevas.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        // Evita que alguna memoria intermedia guarde la sesión de un usuario y se la muestre a otro.
        Object.entries(encabezados).forEach(([clave, valor]) => respuesta.headers.set(clave, valor));
      },
    },
  });

  // Importante: no poner nada entre crear el cliente y esta línea.
  const { data } = await supabase.auth.getClaims();
  const ingreso = Boolean(data?.claims?.sub);
  const ruta = request.nextUrl.pathname;

  const redirigirA = (destino: string) => {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    const redireccion = NextResponse.redirect(url);
    // Conservamos las cookies de sesión renovadas.
    respuesta.cookies.getAll().forEach((c) => redireccion.cookies.set(c));
    return redireccion;
  };

  if (!ingreso && !empiezaCon(ruta, RUTAS_PUBLICAS)) return redirigirA("/ingresar");
  if (ingreso && empiezaCon(ruta, RUTAS_SOLO_SIN_SESION)) return redirigirA("/");

  return respuesta;
}
