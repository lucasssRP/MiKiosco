-- Datos nuevos que pide el diseño para celular:
-- - clientes.tope_fiado_centavos: hasta cuánto le fiás (opcional, en centavos).
-- - movimientos.medio_pago: cómo pagó, efectivo o transferencia (solo en los pagos).
-- - kioscos.alias_transferencia: tu alias, para el mensaje de WhatsApp (opcional).
-- Además, la lista de clientes necesita saber desde cuándo no te pagan, y el alta de un
-- cliente puede venir con la deuda que ya tenía en el cuaderno.
-- No cambia ni borra nada de lo que ya está anotado. La seguridad por fila (RLS) sigue igual.

-- ---------------------------------------------------------------------
-- 1. Columnas nuevas
-- ---------------------------------------------------------------------
alter table public.clientes
  add column tope_fiado_centavos bigint
  constraint clientes_tope_positivo check (tope_fiado_centavos > 0);

-- Los pagos anteriores quedan con el medio vacío: no se sabe cómo pagaron.
alter table public.movimientos
  add column medio_pago text
  constraint movimientos_medio_valido check (medio_pago in ('efectivo', 'transferencia')),
  add constraint movimientos_medio_solo_en_pagos check (medio_pago is null or tipo = 'pago');

-- Un alias tiene entre 6 y 20 letras, números, puntos o guiones.
alter table public.kioscos
  add column alias_transferencia text
  constraint kioscos_alias_valido check (alias_transferencia ~ '^[A-Za-z0-9.-]{6,20}$');

-- ---------------------------------------------------------------------
-- 2. Permisos de las columnas nuevas (las reglas por fila ya existentes siguen valiendo)
-- ---------------------------------------------------------------------
grant insert (tope_fiado_centavos) on public.clientes to authenticated;
grant update (tope_fiado_centavos) on public.clientes to authenticated;
grant insert (medio_pago) on public.movimientos to authenticated;  -- Sin update: no se edita.
grant update (alias_transferencia) on public.kioscos to authenticated;

-- ---------------------------------------------------------------------
-- 3. El medio de pago tampoco se puede editar, ni siquiera al anular.
--    Es la misma función de antes, con medio_pago agregado a la comparación.
-- ---------------------------------------------------------------------
create or replace function public.proteger_movimientos()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' or tg_op = 'TRUNCATE' then
    raise exception 'Los movimientos no se pueden borrar. Si hay un error, anulalo.';
  end if;

  -- A partir de acá es un UPDATE.
  if old.anulado_en is not null then
    raise exception 'Este movimiento ya está anulado y no se puede modificar.';
  end if;

  if new.anulado_en is null then
    raise exception 'Los movimientos no se pueden editar. Solo se pueden anular.';
  end if;

  if (new.id, new.kiosco_id, new.cliente_id, new.tipo, new.monto_centavos, new.nota, new.fecha, new.medio_pago)
     is distinct from
     (old.id, old.kiosco_id, old.cliente_id, old.tipo, old.monto_centavos, old.nota, old.fecha, old.medio_pago) then
    raise exception 'Al anular un movimiento no se puede cambiar ningún otro dato.';
  end if;

  -- La fecha de anulación la pone la base, no quien anula.
  new.anulado_en := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 4. Vista de saldos: las mismas columnas de antes y dos más al final.
--    - ultimo_fiado: fecha del último fiado.
--    - sin_pagar_desde: si debe, desde cuándo no paga. Es su último pago o, si después de
--      ese pago quedó al día, el primer fiado de la deuda actual. Vacío si no debe nada.
--    security_invoker = true: sigue respetando la seguridad por fila de quien consulta.
-- ---------------------------------------------------------------------
create or replace view public.saldos_clientes
with (security_invoker = true)
as
with vigentes as (
  select
    m.cliente_id, m.kiosco_id, m.tipo, m.monto_centavos, m.fecha,
    row_number() over cuenta as orden,
    -- Cuánto debía justo después de este movimiento.
    sum(case when m.tipo = 'fiado' then m.monto_centavos else -m.monto_centavos end) over cuenta as saldo_luego
  from public.movimientos m
  where m.anulado_en is null
  window cuenta as (partition by m.kiosco_id, m.cliente_id order by m.fecha, m.id rows unbounded preceding)
),
con_corte as (
  select
    v.*,
    -- Último momento en que estuvo al día (0 = nunca desde que empezó a deber).
    coalesce(max(v.orden) filter (where v.saldo_luego <= 0)
             over (partition by v.kiosco_id, v.cliente_id), 0) as orden_al_dia
  from vigentes v
)
select
  c.id        as cliente_id,
  c.kiosco_id,
  c.nombre,
  c.activo,
  coalesce(sum(m.monto_centavos) filter (where m.tipo = 'fiado'), 0)::bigint as total_fiado_centavos,
  coalesce(sum(m.monto_centavos) filter (where m.tipo = 'pago'), 0)::bigint  as total_pagado_centavos,
  coalesce(sum(case when m.tipo = 'fiado' then m.monto_centavos
                    else -m.monto_centavos end), 0)::bigint                  as saldo_centavos,
  max(m.fecha) filter (where m.tipo = 'fiado')                               as ultimo_fiado,
  coalesce(
    max(m.fecha) filter (where m.tipo = 'pago' and m.orden > m.orden_al_dia),
    min(m.fecha) filter (where m.orden > m.orden_al_dia)
  )                                                                          as sin_pagar_desde
from public.clientes c
left join con_corte m
  on m.cliente_id = c.id
 and m.kiosco_id = c.kiosco_id
group by c.id, c.kiosco_id, c.nombre, c.activo;

-- ---------------------------------------------------------------------
-- 5. Alta de cliente con la "deuda del cuaderno".
--    Crea el cliente y, si ya debía algo, anota esa deuda como su primer fiado. Las dos
--    cosas juntas: si una falla, no queda ninguna. No es un saldo editable: es un
--    movimiento más, que si está mal se anula.
--    security invoker: corre con los permisos del usuario logueado, así que la seguridad
--    por fila (RLS) controla los dos pasos.
-- ---------------------------------------------------------------------
create function public.crear_cliente(
  p_kiosco_id uuid,
  p_nombre text,
  p_telefono text default null,
  p_nota text default null,
  p_tope_fiado_centavos bigint default null,
  p_deuda_cuaderno_centavos bigint default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  nuevo_id uuid;
begin
  insert into public.clientes (kiosco_id, nombre, telefono, nota, tope_fiado_centavos)
  values (p_kiosco_id, p_nombre, p_telefono, p_nota, p_tope_fiado_centavos)
  returning id into nuevo_id;

  if p_deuda_cuaderno_centavos is not null then
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, nota)
    values (p_kiosco_id, nuevo_id, 'fiado', p_deuda_cuaderno_centavos, 'Deuda del cuaderno');
  end if;

  return nuevo_id;
end;
$$;

revoke all on function public.crear_cliente(uuid, text, text, text, bigint, bigint) from public, anon, authenticated;
grant execute on function public.crear_cliente(uuid, text, text, text, bigint, bigint) to authenticated;
