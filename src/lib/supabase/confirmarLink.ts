import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { crearClienteServidor } from "./servidor";

// Cuando tocás el link de un email de Supabase (confirmar cuenta o recuperar contraseña),
// Supabase te manda de vuelta a la web con un código. Acá lo cambiamos por una sesión
// (cookies) y te llevamos a la página que corresponde.
export async function confirmarLink(request: NextRequest, destino: string) {
  const parametros = request.nextUrl.searchParams;
  const codigo = parametros.get("code");
  const tokenHash = parametros.get("token_hash");
  const tipo = parametros.get("type") as EmailOtpType | null;

  const supabase = await crearClienteServidor();
  let ok = false;
  if (codigo) {
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    ok = !error;
  } else if (tokenHash && tipo) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    ok = !error;
  }

  const url = request.nextUrl.clone();
  url.search = "";
  url.pathname = ok ? destino : "/auth/link-vencido";
  return NextResponse.redirect(url);
}
