"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "../supabase/servidor";
import { LARGO_MINIMO_CONTRASENA, traducirErrorAuth } from "../erroresAuth";

// Acciones de formularios: corren en el servidor, nunca en el navegador.

export type EstadoFormulario = { error?: string; exito?: string };

function leerTexto(datos: FormData, campo: string) {
  const valor = datos.get(campo);
  return typeof valor === "string" ? valor : "";
}

function leerEmail(datos: FormData) {
  return leerTexto(datos, "email").trim().toLowerCase();
}

// Dirección de la web (por ejemplo http://localhost:3000), para armar los links de los emails.
async function direccionWeb() {
  const h = await headers();
  const origen = h.get("origin");
  if (origen) return origen;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const protocolo = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}

export async function crearCuenta(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const email = leerEmail(datos);
  const contrasena = leerTexto(datos, "contrasena");
  const repetida = leerTexto(datos, "contrasena_repetida");

  if (!email) return { error: "Escribí tu email." };
  if (contrasena.length < LARGO_MINIMO_CONTRASENA) {
    return { error: `La contraseña tiene que tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres.` };
  }
  if (contrasena !== repetida) return { error: "Las dos contraseñas no son iguales." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: contrasena,
    options: { emailRedirectTo: `${await direccionWeb()}/auth/confirmar` },
  });
  if (error) return { error: traducirErrorAuth(error) };

  // Si en Supabase está activada la confirmación por email, todavía no hay sesión.
  if (!data.session) {
    return { exito: `Listo. Te mandamos un email a ${email}. Abrilo y tocá el link para activar tu cuenta.` };
  }
  redirect("/");
}

export async function ingresar(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const email = leerEmail(datos);
  const contrasena = leerTexto(datos, "contrasena");
  if (!email || !contrasena) return { error: "Escribí tu email y tu contraseña." };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password: contrasena });
  if (error) return { error: traducirErrorAuth(error) };
  redirect("/");
}

export async function salir() {
  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signOut({ scope: "local" }); // Solo en este navegador.
  if (error) console.error("No se pudo cerrar la sesión:", error.message);
  redirect("/ingresar");
}
