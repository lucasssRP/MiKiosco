# MiKiosco

## Contexto

Web para kioscos chicos de Argentina, atendidos por un solo dueño. Primero se prueba con un solo kiosco.

El dueño del proyecto (Lucas) no programa mucho: explicale siempre en español rioplatense simple qué hacés y por qué, sin dar por sentado que conoce los términos técnicos.

### Visión a largo plazo (NO construir hasta que se pida)

- **Fiado:** libreta de deudas de clientes. Es lo único en lo que trabajamos ahora.
- Comparador de precios entre proveedores.
- Cierre de caja simple.

## Stack

- Next.js (App Router) con TypeScript y Tailwind CSS. Código en `src/`.
- Supabase (PostgreSQL + Auth).
- Más adelante: deploy en Vercel.

Leé también `AGENTS.md`: esta versión de Next.js puede tener cambios respecto de lo que conocés, y la documentación está en `node_modules/next/dist/docs/`.

## Plataforma y diseño

- **Primera etapa: escritorio** (pantalla grande, mouse y teclado). Diseñá para escritorio.
- **Segunda etapa (más adelante): celular y PWA.** No lo hagas ahora, pero construí pensando en eso:
  - Layouts flexibles (flex y grid de Tailwind). Evitá anchos fijos en píxeles.
  - Componentes reutilizables (botones, tarjetas, listas, formularios) para adaptarlos en un solo lugar.
  - La lógica de datos va separada de las pantallas.
- Interfaz en español rioplatense simple ("Lo que te deben", "Anotar fiado", "Registrar pago"), texto grande y buen contraste.
- Anotar un fiado tiene que poder hacerse en pocos clics y con el teclado (por ejemplo, Enter para guardar).

## Reglas de datos

- **Montos en centavos:** los pesos se guardan como números enteros, en centavos. Nunca decimales.
- **El fiado es un libro de movimientos:** cada fiado o pago es un movimiento, y el saldo siempre se calcula sumándolos (no se guarda un saldo aparte).
- **Los movimientos no se borran ni se editan.** Si hay un error, se anulan.
- **Todas las tablas llevan `kiosco_id` y seguridad por fila (RLS)**, aunque ahora haya un solo kiosco.
- **Evitá dependencias innecesarias.** Entre simple y completo, elegí simple.

## Base de datos (módulo de fiado)

El SQL está en `supabase/migrations/` (se aplica pegándolo en el SQL Editor de Supabase, en orden; ver `supabase/COMO_APLICAR.md`). Las pruebas están en `supabase/pruebas/pruebas_fiado.sql`: corren todo como dos usuarios distintos y al final deshacen los datos. Si cambiás la base, agregá una migración nueva (no edites las viejas) y volvé a correr las pruebas.

### Tablas

- **kioscos:** `id`, `nombre`, `dueno_id` (usuario de Supabase Auth; uno por usuario, por defecto el logueado), `creado_en`.
- **clientes:** `id`, `kiosco_id`, `nombre` (obligatorio), `telefono`, `nota`, `activo` (false = archivado), `creado_en`.
- **movimientos:** `id`, `kiosco_id`, `cliente_id`, `tipo` (`fiado` o `pago`), `monto_centavos` (bigint > 0), `nota`, `fecha`, `anulado_en` (vacío = vigente), `motivo_anulacion`.
- **saldos_clientes (vista):** por cliente, `total_fiado_centavos`, `total_pagado_centavos` y `saldo_centavos` (fiados menos pagos, sin anulados). Usa `security_invoker`, así respeta la RLS de quien consulta.

### Reglas que hace cumplir la base

- RLS activada en todo. Cada usuario logueado ve y modifica solo su kiosco. `anon` no tiene acceso. Los permisos (grants) son explícitos porque el proyecto no da acceso automático a tablas nuevas.
- Un movimiento solo puede ser de un cliente del mismo kiosco (clave foránea a `clientes (id, kiosco_id)`).
- Movimientos: no se borran ni se editan (trigger, vale incluso para el administrador). Para anular: `update movimientos set motivo_anulacion = '...', anulado_en = now() where id = ...`. La base pone la hora y la anulación no se puede deshacer.
- Clientes y kioscos no se borran. Los clientes se archivan con `activo = false`. Un cliente no puede cambiar de kiosco.
- Los usuarios solo pueden escribir ciertas columnas (por ejemplo, no pueden elegir `id`, `creado_en` ni crear un movimiento ya anulado).
- La web usa solo la clave pública (publishable). La clave secreta (service_role) nunca va en el código.

## Estructura del código

- `src/app/(publico)/`: pantallas sin sesión (ingresar, crear cuenta, olvidé mi contraseña).
- `src/app/(privado)/`: pantallas con sesión. `bienvenida` crea el kiosco.
- `src/app/(privado)/(libreta)/`: la libreta de fiado. El `layout.tsx` muestra la lista de clientes a la izquierda y cada página va a la derecha: `page.tsx` (inicio), `clientes/nuevo`, `clientes/[id]` (detalle) y `clientes/[id]/editar`.
- `src/components/`: piezas reutilizables (`Botones.tsx`, `Formulario.tsx`) y las del fiado en `components/fiado/`.
- `src/lib/datos/`: lectura y escritura en Supabase (solo servidor). `src/lib/acciones/`: acciones de los formularios (validan y llaman a `datos`).
- `src/lib/montos.ts`, `saldos.ts`, `whatsapp.ts`, `fechas.ts`: lógica pura, sin dependencias, con pruebas.
- Montos: el usuario escribe en formato argentino ("18.500", "1.234,50"); se convierte con `textoACentavos` y se muestra con `formatearPesos`.

## Pruebas automáticas

- `npm test`: lógica de montos, saldos, WhatsApp y fechas (`pruebas/unidad/`, con el probador de Node).
- `npm run e2e`: punta a punta con Playwright (`pruebas/e2e/`). Solo corre contra un Supabase **local** (Docker), nunca contra el real. Ver `pruebas/COMO_PROBAR.md`.
- Antes de cada commit: `npm run lint`, `npm run build`, `npm test` y `npm run e2e`.
- El registro de avance y decisiones está en `PROGRESO.md`.

## Forma de trabajo

1. Antes de escribir código, mostrá un plan en pasos chicos y esperá el OK.
2. Hacé un solo paso por vez. Al terminar cada uno, explicá cómo probarlo y esperá confirmación antes de seguir.
3. **Nunca pongas claves ni secretos en el código.** Van en `.env.local`, que tiene que estar en `.gitignore`. Explicá paso a paso dónde conseguir las claves (por ejemplo, las de Supabase).
4. Commits de git chicos, con mensajes claros en español.

## Cómo probar en la compu de Lucas (Windows)

Usar la terminal `cmd` (no PowerShell) dentro de la carpeta del proyecto:

```
npm install
npm run dev
```

Y abrir http://localhost:3000.
