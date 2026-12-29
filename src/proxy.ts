import type { NextRequest } from "next/server";
import { actualizarSesion } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return actualizarSesion(request);
}

export const config = {
  // Corre en todas las páginas, menos en archivos estáticos (imágenes, íconos, etc.)
  // y en la ficha de la app (manifest): el celular la pide sin sesión, y si la mandamos a
  // "Ingresar" no deja instalar.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
