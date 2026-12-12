-- Paso 2.1: tablas del módulo de fiado.
-- kioscos: un kiosco por usuario (por ahora).
-- clientes: las personas a las que se les fía. No se borran, se archivan.
-- movimientos: la libreta. Cada fiado o pago es una fila. El saldo se calcula sumando.

create table public.kioscos (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null check (length(trim(nombre)) > 0),
  -- Dueño: el usuario logueado de Supabase Auth. Si no se indica, se usa el que está logueado.
  dueno_id   uuid not null unique default auth.uid() references auth.users (id),
  creado_en  timestamptz not null default now()
);

create table public.clientes (
  id         uuid primary key default gen_random_uuid(),
  kiosco_id  uuid not null references public.kioscos (id),
  nombre     text not null check (length(trim(nombre)) > 0),
  telefono   text,
  nota       text,
  activo     boolean not null default true,  -- false = archivado
  creado_en  timestamptz not null default now(),
  -- Permite que los movimientos apunten al par (cliente, kiosco).
  unique (id, kiosco_id)
);

create table public.movimientos (
  id                uuid primary key default gen_random_uuid(),
  kiosco_id         uuid not null references public.kioscos (id),
  cliente_id        uuid not null,
  tipo              text not null check (tipo in ('fiado', 'pago')),
  -- Pesos en centavos, siempre entero y mayor que cero. $1.500 = 150000.
  monto_centavos    bigint not null check (monto_centavos > 0),
  nota              text,
  fecha             timestamptz not null default now(),
  -- Anulación: vacío = vigente. Si se anula, se completan los dos.
  anulado_en        timestamptz,
  motivo_anulacion  text,

  -- El cliente tiene que ser del mismo kiosco que el movimiento.
  constraint movimientos_cliente_mismo_kiosco
    foreign key (cliente_id, kiosco_id) references public.clientes (id, kiosco_id),
  constraint movimientos_anulacion_completa check (
    (anulado_en is null and motivo_anulacion is null)
    or (anulado_en is not null and length(trim(coalesce(motivo_anulacion, ''))) > 0)
  )
);

-- Índices: buscar clientes de un kiosco y movimientos de un kiosco / cliente.
create index clientes_kiosco_id_idx on public.clientes (kiosco_id);
create index movimientos_kiosco_cliente_idx on public.movimientos (kiosco_id, cliente_id);
