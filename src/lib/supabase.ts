import { createClient } from "@supabase/supabase-js";

// Lee la dirección y la clave pública de Supabase desde .env.local.
// Nunca se escriben acá: así no terminan subidas a GitHub.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !clavePublica) {
  throw new Error(
    "Faltan las claves de Supabase. Copiá .env.example como .env.local y completalo.",
  );
}

export const supabase = createClient(url, clavePublica);
