# Cómo correr las pruebas automáticas

Hay dos tipos de pruebas. Antes de cada commit tienen que pasar las dos, junto con `npm run lint` y `npm run build`.

## 1. Pruebas de la lógica (rápidas, no necesitan nada)

Revisan las cuentas de plata: pasar "18.500" a centavos, mostrar "$ 18.500", calcular saldos,
ordenar por deuda, el buscador, el link de WhatsApp y las fechas.

```
npm test
```

Usan el probador que ya viene con Node (no hace falta instalar nada). Están en `pruebas/unidad/`.

## 2. Pruebas de punta a punta (abren la web en un navegador)

Usan la web como una persona: crean una cuenta y un kiosco, clientes, anotan fiados y pagos,
anulan movimientos y revisan que el saldo sea el correcto. Están en `pruebas/e2e/`.

**Nunca se corren contra tu Supabase real**: la base no deja borrar nada, así que quedarían
cuentas y clientes de prueba para siempre. Por eso corren contra un Supabase **local** (una copia
vacía que corre en la compu, con Docker). Si no le pasás uno local, la prueba se niega a arrancar.

Para correrlas hace falta Docker. En la compu donde las corrió Claude:

```
npx supabase init                 # una sola vez, en una carpeta aparte
# copiar los archivos de supabase/migrations/ a la carpeta supabase/migrations/ de esa carpeta
npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
```

`supabase start` muestra la dirección (`API_URL`, normalmente http://127.0.0.1:54321) y la clave
pública (`PUBLISHABLE_KEY`). Con esos dos datos, en esta carpeta:

```
E2E_SUPABASE_URL=http://127.0.0.1:54321 E2E_SUPABASE_PUBLISHABLE_KEY=sb_publishable_... npm run e2e
```

La primera vez, si Playwright pide un navegador: `npx playwright install chromium`.

Las pruebas de seguridad de la base (`supabase/pruebas/*.sql`) también se pueden correr contra
el Supabase local con `psql`, o en el SQL Editor de Supabase como explica `supabase/COMO_APLICAR.md`.
