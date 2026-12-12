-- Paso 2.2: reglas que la base hace cumplir siempre, venga de donde venga el cambio.
-- - Los movimientos no se borran ni se editan. Solo se anulan, una vez y para siempre.
-- - Los clientes y los kioscos no se borran (los clientes se archivan con activo = false).

create function public.proteger_movimientos()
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

  if (new.id, new.kiosco_id, new.cliente_id, new.tipo, new.monto_centavos, new.nota, new.fecha)
     is distinct from
     (old.id, old.kiosco_id, old.cliente_id, old.tipo, old.monto_centavos, old.nota, old.fecha) then
    raise exception 'Al anular un movimiento no se puede cambiar ningún otro dato.';
  end if;

  -- La fecha de anulación la pone la base, no quien anula.
  new.anulado_en := now();
  return new;
end;
$$;

create trigger movimientos_proteger_cambios
  before update or delete on public.movimientos
  for each row execute function public.proteger_movimientos();

create trigger movimientos_proteger_truncate
  before truncate on public.movimientos
  for each statement execute function public.proteger_movimientos();

create function public.impedir_borrado()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name = 'clientes' then
    raise exception 'Los clientes no se borran. Archivalo (activo = false).';
  end if;
  raise exception 'Los datos de % no se pueden borrar.', tg_table_name;
end;
$$;

create trigger clientes_impedir_borrado
  before delete on public.clientes
  for each row execute function public.impedir_borrado();

create trigger clientes_impedir_truncate
  before truncate on public.clientes
  for each statement execute function public.impedir_borrado();

create trigger kioscos_impedir_borrado
  before delete on public.kioscos
  for each row execute function public.impedir_borrado();

create trigger kioscos_impedir_truncate
  before truncate on public.kioscos
  for each statement execute function public.impedir_borrado();
