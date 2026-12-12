// Lee la dirección y la clave pública de Supabase desde .env.local.
// Nunca se escriben en el código: así no terminan subidas a GitHub.
export function leerConfigSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clavePublica) return null;
  return { url, clavePublica };
}
