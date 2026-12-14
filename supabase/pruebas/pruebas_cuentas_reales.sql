-- =====================================================================
-- Pruebas con cuentas reales (paso 3)
--
-- Antes: creá 2 cuentas en la web (Crear cuenta) y en cada una creá su kiosco.
-- Cómo usarlo: en Supabase > SQL Editor, pegá TODO este archivo y tocá Run.
-- Abajo aparece una tabla con cada prueba y "OK" o "FALLÓ".
--
-- Qué hace: por cada usuario real que tiene kiosco, se hace pasar por él (como si
-- estuviera logueado en la web) e intenta ver y tocar el kiosco de otro usuario.
-- Al final DESHACE TODO: no cambia ni guarda nada.
-- =====================================================================

create or replace function pg_temp.pruebas_cuentas_reales()
returns table (n int, usuario text, prueba text, resultado text, detalle text)
language plpgsql
as $$
declare
  u record;
  otro_kiosco uuid;
  num int;
  ok boolean;
  msg text;
  r_usuario text[] := '{}';
  r_prueba text[] := '{}';
  r_ok boolean[] := '{}';
  r_det text[] := '{}';
begin
  if (select count(*) from public.kioscos) < 2 then
    return query select 1, '-'::text, 'Hay al menos 2 kioscos creados'::text, 'FALLÓ'::text,
      'Creá 2 cuentas en la web y un kiosco en cada una, y volvé a correr esto.'::text;
    return;
  end if;

  begin -- Todo lo de adentro se deshace al final.
    for u in
      select k.dueno_id, k.id as kiosco_id, k.nombre, au.email
      from public.kioscos k join auth.users au on au.id = k.dueno_id
      order by k.creado_en
    loop
      select id into otro_kiosco from public.kioscos where id <> u.kiosco_id order by creado_en limit 1;

      -- Nos hacemos pasar por este usuario.
      reset role;
      perform set_config('request.jwt.claim.sub', u.dueno_id::text, true);
      perform set_config('request.jwt.claims', json_build_object('sub', u.dueno_id, 'role', 'authenticated')::text, true);
      set local role authenticated;

      -- 1. Ve solo su kiosco
      select count(*) into num from public.kioscos;
      ok := num = 1 and exists (select 1 from public.kioscos where id = u.kiosco_id);
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'Ve solo su propio kiosco'::text;
      r_ok := r_ok || ok;
      r_det := r_det || ('Ve ' || num || ' kiosco(s): ' || coalesce((select string_agg(nombre, ', ') from public.kioscos), 'ninguno'));

      -- 2. No puede leer el kiosco de otro aunque sepa su código
      select count(*) into num from public.kioscos where id = otro_kiosco;
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'No puede leer el kiosco de otro usuario'::text;
      r_ok := r_ok || (num = 0);
      r_det := r_det || ('Filas vistas: ' || num);

      -- 3. No puede cambiarle el nombre al kiosco de otro
      update public.kioscos set nombre = 'HACKEADO' where id = otro_kiosco;
      get diagnostics num = row_count;
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'No puede cambiar el kiosco de otro usuario'::text;
      r_ok := r_ok || (num = 0);
      r_det := r_det || ('Filas cambiadas: ' || num);

      -- 4. No puede anotar clientes en el kiosco de otro
      begin
        insert into public.clientes (kiosco_id, nombre) values (otro_kiosco, 'PRUEBA intruso');
        ok := false; msg := 'Pudo crear un cliente en otro kiosco (¡mal!)';
      exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
      end;
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'No puede crear clientes en el kiosco de otro'::text;
      r_ok := r_ok || ok; r_det := r_det || msg;

      -- 5. No puede crear un segundo kiosco
      begin
        insert into public.kioscos (nombre) values ('PRUEBA segundo kiosco');
        ok := false; msg := 'Pudo crear un segundo kiosco (¡mal!)';
      exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
      end;
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'No puede crear un segundo kiosco'::text;
      r_ok := r_ok || ok; r_det := r_det || msg;

      -- 6. No puede crear un kiosco a nombre de otro usuario
      begin
        insert into public.kioscos (nombre, dueno_id) values ('PRUEBA ajeno', gen_random_uuid());
        ok := false; msg := 'Pudo elegir otro dueño (¡mal!)';
      exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
      end;
      r_usuario := r_usuario || u.email::text;
      r_prueba := r_prueba || 'No puede crear un kiosco a nombre de otro'::text;
      r_ok := r_ok || ok; r_det := r_det || msg;
    end loop;

    reset role;
    raise exception 'FIN_PRUEBAS';
  exception
    when others then
      if sqlerrm <> 'FIN_PRUEBAS' then
        r_usuario := r_usuario || '-'::text;
        r_prueba := r_prueba || 'ERROR inesperado (las pruebas se cortaron)'::text;
        r_ok := r_ok || false;
        r_det := r_det || sqlerrm;
      end if;
  end;

  return query
    select i, r_usuario[i], r_prueba[i], case when r_ok[i] then 'OK' else 'FALLÓ' end, r_det[i]
    from generate_subscripts(r_prueba, 1) as i;
end;
$$;

select * from pg_temp.pruebas_cuentas_reales();
