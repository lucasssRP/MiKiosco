-- Paso 2.3: seguridad por fila (RLS) y permisos.
-- Cada usuario logueado ve y modifica solo lo de su propio kiosco.
-- Los visitantes sin login (anon) no tienen acceso a nada.

alter table public.kioscos     enable row level security;
alter table public.clientes    enable row level security;
alter table public.movimientos enable row level security;

-- Empezamos de cero: sacamos cualquier permiso que haya puesto Supabase por defecto.
revoke all on public.kioscos, public.clientes, public.movimientos from anon, authenticated;

-- Permisos (qué columnas se pueden tocar). Nadie tiene permiso de borrar.
grant select on public.kioscos to authenticated;
grant insert (nombre) on public.kioscos to authenticated;
grant update (nombre) on public.kioscos to authenticated;

grant select on public.clientes to authenticated;
grant insert (kiosco_id, nombre, telefono, nota, activo) on public.clientes to authenticated;
grant update (nombre, telefono, nota, activo) on public.clientes to authenticated;

grant select on public.movimientos to authenticated;
grant insert (kiosco_id, cliente_id, tipo, monto_centavos, nota, fecha) on public.movimientos to authenticated;
-- La única modificación posible: anular.
grant update (anulado_en, motivo_anulacion) on public.movimientos to authenticated;

-- Reglas por fila: kioscos
create policy "Ver mi kiosco" on public.kioscos
  for select to authenticated
  using (dueno_id = (select auth.uid()));

create policy "Crear mi kiosco" on public.kioscos
  for insert to authenticated
  with check (dueno_id = (select auth.uid()));

create policy "Cambiar mi kiosco" on public.kioscos
  for update to authenticated
  using (dueno_id = (select auth.uid()))
  with check (dueno_id = (select auth.uid()));

-- Reglas por fila: clientes
create policy "Ver clientes de mi kiosco" on public.clientes
  for select to authenticated
  using (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));

create policy "Crear clientes en mi kiosco" on public.clientes
  for insert to authenticated
  with check (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));

create policy "Cambiar clientes de mi kiosco" on public.clientes
  for update to authenticated
  using (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())))
  with check (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));

-- Reglas por fila: movimientos
create policy "Ver movimientos de mi kiosco" on public.movimientos
  for select to authenticated
  using (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));

create policy "Anotar movimientos en mi kiosco" on public.movimientos
  for insert to authenticated
  with check (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));

create policy "Anular movimientos de mi kiosco" on public.movimientos
  for update to authenticated
  using (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())))
  with check (kiosco_id in (select id from public.kioscos where dueno_id = (select auth.uid())));
