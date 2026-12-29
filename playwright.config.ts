import { defineConfig } from "@playwright/test";

// Pruebas de punta a punta: abren la web en un navegador y la usan como una persona.
// IMPORTANTE: corren contra un Supabase LOCAL (en tu compu, con Docker), nunca contra el real,
// porque la base no deja borrar datos y quedarían clientes y movimientos de prueba para siempre.
// Ver pruebas/COMO_PROBAR.md.

const url = process.env.E2E_SUPABASE_URL ?? "";
const clave = process.env.E2E_SUPABASE_PUBLISHABLE_KEY ?? "";

if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url) || !clave) {
  throw new Error(
    "Las pruebas de punta a punta solo corren contra un Supabase local. " +
      "Definí E2E_SUPABASE_URL (http://127.0.0.1:54321) y E2E_SUPABASE_PUBLISHABLE_KEY. Ver pruebas/COMO_PROBAR.md.",
  );
}

const PUERTO = 3100;

export default defineConfig({
  testDir: "pruebas/e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    locale: "es-AR",
    timezoneId: "America/Argentina/Buenos_Aires",
    trace: "off",
  },
  webServer: {
    command: `npx next dev -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}/ingresar`,
    timeout: 180_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: clave,
    },
  },
});
