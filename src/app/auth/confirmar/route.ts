import type { NextRequest } from "next/server";
import { confirmarLink } from "@/lib/supabase/confirmarLink";

// Link del email "confirmá tu cuenta": activa la sesión y te lleva al inicio.
export async function GET(request: NextRequest) {
  return confirmarLink(request, "/");
}
