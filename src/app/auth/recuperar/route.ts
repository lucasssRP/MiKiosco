import type { NextRequest } from "next/server";
import { confirmarLink } from "@/lib/supabase/confirmarLink";

// Link del email "recuperá tu contraseña": activa la sesión y te lleva a elegir una nueva.
export async function GET(request: NextRequest) {
  return confirmarLink(request, "/nueva-contrasena");
}
