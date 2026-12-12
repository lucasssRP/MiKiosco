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
