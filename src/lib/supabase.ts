import { createClient } from "@supabase/supabase-js";
import { leerConfigSupabase } from "./configSupabase";

const config = leerConfigSupabase();

if (!config) {
  throw new Error(
    "Faltan las claves de Supabase. Copiá .env.example como .env.local y completalo.",
  );
}

export const supabase = createClient(config.url, config.clavePublica);
