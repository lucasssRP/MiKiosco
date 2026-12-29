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
- Deploy en Netlify (ver "Deploy" más abajo).

Leé también `AGENTS.md`: esta versión de Next.js puede tener cambios respecto de lo que conocés, y la documentación está en `node_modules/next/dist/docs/`.

## Plataforma y diseño

- **El diseño principal es el de celular** (390 x 844). Primero se diseña y se prueba ahí.
- **En computadora tiene que seguir siendo usable** (desde `lg`, 1024 px): lista de clientes a la izquierda y detalle a la derecha, con los mismos colores y letra.
- **App instalable (PWA):** la ficha es `src/app/manifest.ts`; los íconos (toldo de kiosco) están en `public/iconos/`, `src/app/icon.svg`, `apple-icon.png` y `favicon.ico`. No funciona sin internet (no hay service worker). `manifest.webmanifest` tiene que quedar afuera del proxy: el celular lo pide sin sesión.
- **Deploy:** en Netlify, con la cuenta de Lucas: https://mikiosco-hs2t.netlify.app. Se publica solo con cada cambio en `main`.
- Layouts flexibles (flex y grid de Tailwind), componentes reutilizables y la lógica de datos separada de las pantallas.
- Interfaz en español rioplatense simple ("Lo que te deben", "Anotar fiado", "Registrar pago"), texto grande y buen contraste.
- Anotar un fiado tiene que poder hacerse en pocos toques y, en computadora, con el teclado (Enter guarda, Escape vuelve; en la cuenta, F abre fiado y P abre pago).

### Estilo "cuaderno"

- Colores, letra (Onest) y tamaños están en `src/app/globals.css`. Usar esas clases (`bg-azul`, `text-gris`, `text-17`), no colores sueltos.
- Azul = deuda y fiar. Verde = pagos y WhatsApp. Rojo = 30 días o más sin pagar (`DIAS_DE_ATRASO`), errores y anular.
- Botón principal de 60 px abajo de la pantalla (`BarraInferior`). Todo lo que se toca mide 44 px o más. Letra de 13 px como mínimo.
- El signo $ y el número no se cortan en dos renglones: `formatearPesos` usa un espacio duro (`\u00a0`). Tenerlo en cuenta al comparar textos en las pruebas.

## Reglas de datos

- **Montos en centavos:** los pesos se guardan como números enteros, en centavos. Nunca decimales.
- **El fiado es un libro de movimientos:** cada fiado o pago es un movimiento, y el saldo siempre se calcula sumándolos (no se guarda un saldo aparte).
- **Los movimientos no se borran ni se editan.** Si hay un error, se anulan.
- **Todas las tablas llevan `kiosco_id` y seguridad por fila (RLS)**, aunque ahora haya un solo kiosco.
- **Evitá dependencias innecesarias.** Entre simple y completo, elegí simple.

## Base de datos (módulo de fiado)

El SQL está en `supabase/migrations/` (se aplica pegándolo en el SQL Editor de Supabase, en orden; ver `supabase/COMO_APLICAR.md`). Las pruebas están en `supabase/pruebas/`: `pruebas_fiado.sql` corre todo como dos usuarios inventados y `pruebas_cuentas_reales.sql` hace lo mismo con las cuentas creadas desde la web. Los dos deshacen todo al final. Si cambiás la base, agregá una migración nueva (no edites las viejas) y volvé a correr las pruebas.

### Tablas

- **kioscos:** `id`, `nombre`, `alias_transferencia` (opcional, para WhatsApp), `dueno_id` (usuario de Supabase Auth; uno por usuario, por defecto el logueado), `creado_en`.
- **clientes:** `id`, `kiosco_id`, `nombre` (obligatorio), `telefono`, `nota`, `tope_fiado_centavos` (opcional, solo avisa), `activo` (false = archivado), `creado_en`.
- **movimientos:** `id`, `kiosco_id`, `cliente_id`, `tipo` (`fiado` o `pago`), `monto_centavos` (bigint > 0), `medio_pago` (`efectivo` o `transferencia`, solo en pagos; vacío en los viejos), `nota`, `fecha`, `anulado_en` (vacío = vigente), `motivo_anulacion`.
- **saldos_clientes (vista):** por cliente, `total_fiado_centavos`, `total_pagado_centavos` y `saldo_centavos` (fiados menos pagos, sin anulados), `ultimo_fiado` y `sin_pagar_desde` (último pago o, si después quedó al día, el primer fiado de la deuda actual). Usa `security_invoker`, así respeta la RLS de quien consulta.
- **crear_cliente (función):** da de alta un cliente y, si trae "deuda del cuaderno", la anota como su primer fiado con esa nota. Hace las dos cosas o ninguna. Corre con los permisos del usuario (`security invoker`), así que vale la RLS.

### Reglas que hace cumplir la base

- RLS activada en todo. Cada usuario logueado ve y modifica solo su kiosco. `anon` no tiene acceso. Los permisos (grants) son explícitos porque el proyecto no da acceso automático a tablas nuevas.
- Un movimiento solo puede ser de un cliente del mismo kiosco (clave foránea a `clientes (id, kiosco_id)`).
- Movimientos: no se borran ni se editan (trigger, vale incluso para el administrador). Para anular: `update movimientos set motivo_anulacion = '...', anulado_en = now() where id = ...`. La base pone la hora y la anulación no se puede deshacer.
- Clientes y kioscos no se borran. Los clientes se archivan con `activo = false`. Un cliente no puede cambiar de kiosco.
- Los usuarios solo pueden escribir ciertas columnas (por ejemplo, no pueden elegir `id`, `creado_en` ni crear un movimiento ya anulado).
- La web usa solo la clave pública (publishable). La clave secreta (service_role) nunca va en el código.

## Login y alta del kiosco

Supabase Auth con email y contraseña, usando `@supabase/ssr`. La sesión se guarda en cookies, así el servidor sabe quién está logueado.

### Archivos principales

- `src/proxy.ts` + `src/lib/supabase/proxy.ts`: en Next.js 16 el "middleware" se llama **proxy**. Corre antes de cada página: renueva la sesión, manda a `/ingresar` a quien no ingresó y manda al inicio a quien ya ingresó y abre `/ingresar` o `/crear-cuenta`. Las rutas públicas están en `RUTAS_PUBLICAS`.
- `src/lib/supabase/servidor.ts`: conexión a Supabase para el servidor. Se crea una nueva en cada pedido.
- `src/lib/sesion.ts`: `obtenerUsuario()` y `exigirUsuario()`. Usan `getClaims()`, que verifica la firma del token (no usar `getSession()` para decidir permisos). **Cada página privada vuelve a llamar a `exigirUsuario()`** (o a `exigirKiosco()`): no alcanza con el proxy.
- `src/lib/datos/kioscos.ts`: `obtenerMiKiosco()`, `exigirKiosco()` (manda a `/bienvenida` si no tiene) y `crearMiKiosco()`. No filtra por dueño: lo hace la RLS.
- `src/lib/acciones/`: acciones de formularios (corren en el servidor): crear cuenta, ingresar, salir, pedir recuperación, elegir contraseña nueva, crear kiosco.
- `src/lib/erroresAuth.ts`: traduce los códigos de error de Supabase a mensajes en español. Nunca mostrar el error técnico.
- `src/components/Formulario.tsx`: `Campo`, `BotonPrincipal` y `MensajeFormulario`, reutilizables.

### Pantallas

- Públicas, en `src/app/(publico)/`: `/ingresar`, `/crear-cuenta` y `/olvide-mi-contrasena`.
- Privadas, en `src/app/(privado)/`: la barra con el email y **Salir** es `BarraPrivada`; en la libreta se ve solo en computadora, y en el celular "Salir" está en `/kiosco` (se llega tocando el nombre del kiosco). Son `/` (la libreta de fiado, ver abajo), `/bienvenida` (crear el kiosco, solo el nombre) y `/nueva-contrasena`.
- Links de los emails: `/auth/confirmar` (confirmar cuenta) y `/auth/recuperar` (recuperar contraseña). Cambian el código del link por una sesión. Si el link venció, mandan a `/auth/link-vencido`. El link tiene que abrirse en el mismo navegador donde se pidió.

### Reglas

- Contraseña de 8 caracteres como mínimo (`LARGO_MINIMO_CONTRASENA`; también configurado en Supabase).
- Un kiosco por usuario: lo garantiza la base (`dueno_id` único). Si se intenta crear otro, la base devuelve el error `23505` y la web muestra "Ya tenés un kiosco creado".
- "Salir" cierra la sesión solo en ese navegador. Cambiar la contraseña (desde "Mi kiosco") cierra las otras sesiones; el otro dispositivo puede tardar hasta una hora en notarlo.
- Los links de los emails usan siempre la dirección oficial (`DIRECCION_WEB`, que `next.config.ts` toma de Netlify), no la que manda el navegador.
- Con cache components activado, todo lo que lee la sesión va dentro de `<Suspense>`.

### Configuración de Supabase (panel)

- Authentication → Sign In / Providers: Email activado, "Confirm email" **apagado mientras probamos** (prenderlo antes de usarlo con clientes reales) y contraseña mínima de 8.
- Authentication → URL Configuration: Site URL `https://mikiosco-hs2t.netlify.app` y Redirect URLs `https://mikiosco-hs2t.netlify.app/**` y `http://localhost:3000/**`. No usar comodines como `https://*.netlify.app/**`: dejarían mandar los links de recuperación a la web de otra persona.
- Email gratis de Supabase: solo manda a los emails del equipo del proyecto, 2 por hora, y no se pueden cambiar los textos (llegan en inglés). Para clientes reales va a hacer falta un servicio de email propio (SMTP).
- Para probar con varias cuentas sin mandar emails: `tuemail+prueba1@gmail.com`, `tuemail+prueba2@gmail.com`, etc. Supabase rechaza dominios inventados como `test.com`.

## Seguridad de la web

- `next.config.ts` manda encabezados de seguridad en todas las páginas. La política de contenido (CSP) solo deja cargar cosas de la propia web: si algún día se usa un servicio externo desde el navegador, hay que agregarlo ahí.
- `/kiosco/copia` descarga la libreta completa en CSV (`src/lib/copia.ts`). Es la copia de seguridad: el plan gratis de Supabase no hace copias automáticas.
- Los límites de largo y de monto están en la web y también en la base (`20261229220000_limites.sql`). Si cambia uno, cambiar el otro.
- Mantener Next.js al día: salen arreglos de seguridad seguido.

## Estructura del código

- `src/app/(publico)/`: pantallas sin sesión (ingresar, crear cuenta, olvidé mi contraseña).
- `src/app/(privado)/`: pantallas con sesión. `bienvenida` crea el kiosco.
- `src/app/(privado)/(libreta)/`: la libreta de fiado. En el celular se ve una pantalla por vez; en computadora el `layout.tsx` deja la lista a la izquierda (`ZonaLista`). Rutas: `/` (inicio), `/anotar` (elegir a quién), `/clientes/nuevo`, `/clientes/[id]` (cuenta), `/clientes/[id]/fiado`, `/pago`, `/whatsapp` y `/editar`, y `/kiosco` (alias y salir).
- `ReiniciarAlSalir`: Next.js recuerda lo escrito en las pantallas visitadas. Todo formulario de plata va adentro de este componente, para que no reaparezca un monto ya guardado.
- `src/components/`: piezas reutilizables (`Botones.tsx`, `Formulario.tsx`) y las del fiado en `components/fiado/`.
- `src/lib/datos/`: lectura y escritura en Supabase (solo servidor). `src/lib/acciones/`: acciones de los formularios (validan y llaman a `datos`).
- `src/lib/montos.ts`, `saldos.ts`, `whatsapp.ts`, `fechas.ts`, `descripciones.ts`: lógica pura, sin dependencias, con pruebas.
- Montos: el usuario escribe en formato argentino ("18.500", "1.234,50"); se convierte con `textoACentavos` y se muestra con `formatearPesos`. `CampoMonto` y `CampoPesos` acomodan los puntos mientras se escribe.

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

Para probar desde el celular (misma red wifi): `npm run celular` y, en el celular, abrir la dirección "Network" que aparece (por ejemplo `http://192.168.0.15:3000`). No usar `npm run dev` para eso: Next.js bloquea otros dispositivos en ese modo.
