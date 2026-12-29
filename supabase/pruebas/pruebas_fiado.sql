-- =====================================================================
-- Pruebas del módulo de fiado (necesita TODAS las migraciones aplicadas)
--
-- Cómo usarlo: en Supabase > SQL Editor, pegá TODO este archivo y tocá Run.
-- Abajo aparece una tabla con cada prueba y "OK" o "FALLÓ".
--
-- Qué hace: crea 2 usuarios de prueba, cada uno con su kiosco, clientes y
-- movimientos. Después se hace pasar por cada usuario (como si estuviera
-- logueado en la web) y prueba que la seguridad y las reglas funcionen.
--
-- Al final DESHACE TODO: no queda ningún dato de prueba guardado.
-- No usa la clave secreta (service_role).
-- =====================================================================

create or replace function pg_temp.pruebas_fiado()
returns table (n int, prueba text, resultado text, detalle text)
language plpgsql
as $$
declare
  -- Usuarios de prueba (códigos fijos para reconocerlos).
  u_a uuid := 'aaaaaaaa-0000-4000-a000-000000000001';
  u_b uuid := 'bbbbbbbb-0000-4000-b000-000000000002';
  k_a uuid; k_b uuid;
  c_a1 uuid; c_a2 uuid; c_b1 uuid;
  m_a1 uuid; m_anular uuid; m_b1 uuid;
  m_medio uuid; c_cuaderno uuid; c_dias uuid;
  filas int;
  num int;
  num2 int;
  ok boolean;
  msg text;
  esperado jsonb;
  obtenido jsonb;
  -- Resultados (se guardan en variables para que sobrevivan al "deshacer").
  r_prueba text[] := '{}';
  r_ok boolean[] := '{}';
  r_det text[] := '{}';
begin
  begin -- Todo lo de adentro se deshace al final.

    -- ---------------------------------------------------------------
    -- Preparación: dos usuarios de prueba en Supabase Auth.
    -- ---------------------------------------------------------------
    insert into auth.users (id, email, aud, role)
    values (u_a, 'prueba-a@mikiosco.test', 'authenticated', 'authenticated'),
           (u_b, 'prueba-b@mikiosco.test', 'authenticated', 'authenticated');

    -- ---------------------------------------------------------------
    -- Usuario A crea su kiosco, 2 clientes y movimientos.
    -- ---------------------------------------------------------------
    perform set_config('request.jwt.claim.sub', u_a::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
    set local role authenticated;

    insert into public.kioscos (nombre) values ('PRUEBA Kiosco A') returning id into k_a;
    insert into public.clientes (kiosco_id, nombre, telefono) values (k_a, 'PRUEBA Juan', '1155550000') returning id into c_a1;
    insert into public.clientes (kiosco_id, nombre) values (k_a, 'PRUEBA La del 3ro') returning id into c_a2;

    -- Juan: fía 1500 + 500, paga 700, y hay un fiado de 300 y un pago de 200 que se anulan.
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, nota)
      values (k_a, c_a1, 'fiado', 150000, 'Compra grande') returning id into m_a1;
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a1, 'fiado', 50000);
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a1, 'pago', 70000);
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, nota)
      values (k_a, c_a1, 'fiado', 30000, 'Anotado por error') returning id into m_anular;
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a1, 'pago', 20000);
    -- La del 3ro: fía 100 y paga 100.
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a2, 'fiado', 10000);
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a2, 'pago', 10000);

    -- ---------------------------------------------------------------
    -- Usuario B crea su kiosco, 1 cliente y 1 movimiento.
    -- ---------------------------------------------------------------
    reset role;
    perform set_config('request.jwt.claim.sub', u_b::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', u_b, 'role', 'authenticated')::text, true);
    set local role authenticated;

    insert into public.kioscos (nombre) values ('PRUEBA Kiosco B') returning id into k_b;
    insert into public.clientes (kiosco_id, nombre) values (k_b, 'PRUEBA Pedro') returning id into c_b1;
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos)
      values (k_b, c_b1, 'fiado', 99900) returning id into m_b1;

    -- =================================================================
    -- a) Cada usuario ve solo lo suyo
    -- =================================================================
    -- (Seguimos como B)
    select count(*) into num from public.kioscos;
    ok := num = 1;
    select count(*) into filas from public.clientes;
    ok := ok and filas = 1;
    select count(*) into num from public.movimientos;
    ok := ok and num = 1;
    r_prueba := r_prueba || 'a) B ve solo su kiosco, sus clientes y sus movimientos'::text;
    r_ok := r_ok || ok;
    r_det := r_det || format('B ve %s cliente(s) y %s movimiento(s); esperado 1 y 1', filas, num);

    reset role;
    perform set_config('request.jwt.claim.sub', u_a::text, true);
    perform set_config('request.jwt.claims', json_build_object('sub', u_a, 'role', 'authenticated')::text, true);
    set local role authenticated;

    select count(*) into num from public.kioscos where id = k_a;
    ok := num = 1 and (select count(*) from public.kioscos) = 1;
    select count(*) into filas from public.clientes;
    ok := ok and filas = 2;
    select count(*) into num from public.movimientos;
    ok := ok and num = 7;
    r_prueba := r_prueba || 'a) A ve solo su kiosco, sus clientes y sus movimientos'::text;
    r_ok := r_ok || ok;
    r_det := r_det || format('A ve %s cliente(s) y %s movimiento(s); esperado 2 y 7', filas, num);

    -- =================================================================
    -- b) A no puede leer, crear ni modificar datos del kiosco de B
    -- =================================================================
    select count(*) into num from public.clientes where kiosco_id = k_b;
    select count(*) into filas from public.movimientos where id = m_b1;
    ok := num = 0 and filas = 0
          and (select count(*) from public.saldos_clientes where kiosco_id = k_b) = 0
          and (select count(*) from public.kioscos where id = k_b) = 0;
    r_prueba := r_prueba || 'b) A no puede LEER datos de B (ni en la vista de saldos)'::text;
    r_ok := r_ok || ok;
    r_det := r_det || format('A ve %s clientes y %s movimientos de B; esperado 0 y 0', num, filas);

    begin
      insert into public.clientes (kiosco_id, nombre) values (k_b, 'PRUEBA Intruso');
      ok := false; msg := 'Se pudo crear el cliente (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'b) A no puede CREAR un cliente en el kiosco de B'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_b, c_b1, 'pago', 99900);
      ok := false; msg := 'Se pudo anotar el movimiento (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'b) A no puede CREAR un movimiento en el kiosco de B'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    update public.clientes set nombre = 'HACKEADO' where id = c_b1;
    get diagnostics filas = row_count;
    update public.movimientos set anulado_en = now(), motivo_anulacion = 'sabotaje' where id = m_b1;
    get diagnostics num = row_count;
    update public.kioscos set nombre = 'HACKEADO' where id = k_b;
    get diagnostics num2 = row_count;
    ok := filas = 0 and num = 0 and num2 = 0;
    r_prueba := r_prueba || 'b) A no puede MODIFICAR ni ANULAR datos de B'::text;
    r_ok := r_ok || ok;
    r_det := r_det || format('Filas cambiadas: clientes %s, movimientos %s, kioscos %s; esperado 0, 0 y 0', filas, num, num2);

    -- Un visitante sin login no ve nada.
    reset role;
    set local role anon;
    begin
      perform count(*) from public.clientes;
      ok := false; msg := 'Un visitante sin login pudo leer clientes (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'b) Un visitante SIN LOGIN no puede leer nada'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;
    reset role;
    set local role authenticated;  -- de nuevo como A

    -- =================================================================
    -- c) Los movimientos no se borran ni se editan, solo se anulan
    -- =================================================================
    begin
      delete from public.movimientos where id = m_a1;
      ok := false; msg := 'Se pudo borrar (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) A no puede BORRAR su propio movimiento'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      update public.movimientos set monto_centavos = 1 where id = m_a1;
      ok := false; msg := 'Se pudo cambiar el monto (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) A no puede EDITAR el monto de su movimiento'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      update public.movimientos set anulado_en = now(), motivo_anulacion = 'Anotado dos veces' where id = m_anular;
      get diagnostics filas = row_count;
      ok := filas = 1; msg := format('Anulado (%s fila)', filas);
    exception when others then ok := false; msg := 'No se pudo anular: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) A SÍ puede ANULAR su movimiento (con motivo)'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      update public.movimientos set anulado_en = now(), motivo_anulacion = null
        where kiosco_id = k_a and tipo = 'pago' and monto_centavos = 20000;
      ok := false; msg := 'Se anuló sin motivo (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) No se puede anular SIN motivo'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- Ahora sí anulamos el pago de 200 (con motivo) para la prueba e).
    update public.movimientos set anulado_en = now(), motivo_anulacion = 'Pago cargado de más'
      where kiosco_id = k_a and tipo = 'pago' and monto_centavos = 20000;

    begin
      update public.movimientos set anulado_en = null, motivo_anulacion = null where id = m_anular;
      ok := false; msg := 'Se pudo deshacer la anulación (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) Una anulación NO se puede deshacer'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- Ni siquiera el administrador (SQL Editor) puede borrar o editar.
    reset role;
    begin
      delete from public.movimientos where id = m_a1;
      ok := false; msg := 'El administrador pudo borrar (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    begin
      update public.movimientos set monto_centavos = 1 where id = m_a1;
      ok := false; msg := 'El administrador pudo editar (¡mal!)';
    exception when others then ok := ok and true; msg := msg || ' / ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) Ni el administrador puede borrar o editar movimientos'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;
    set local role authenticated;  -- de nuevo como A

    begin
      delete from public.clientes where id = c_a2;
      ok := false; msg := 'Se pudo borrar el cliente (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) Los clientes no se borran'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      update public.clientes set activo = false where id = c_a2;
      get diagnostics filas = row_count;
      ok := filas = 1; msg := 'Cliente archivado';
    exception when others then ok := false; msg := 'No se pudo archivar: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'c) Los clientes SÍ se pueden archivar'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- =================================================================
    -- d) Montos inválidos y clientes de otro kiosco
    -- =================================================================
    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a1, 'fiado', 0);
      ok := false; msg := 'Se anotó monto 0 (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'd) No se puede anotar monto CERO'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_a1, 'fiado', -5000);
      ok := false; msg := 'Se anotó monto negativo (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'd) No se puede anotar monto NEGATIVO'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (k_a, c_b1, 'fiado', 5000);
      ok := false; msg := 'Se anotó a un cliente de otro kiosco (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'd) A no puede anotarle a un cliente del kiosco de B'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- =================================================================
    -- e) La vista de saldos da bien
    -- Juan: 1500 + 500 - 700 = 1300 (no cuentan el fiado de 300 ni el pago de 200 anulados)
    -- La del 3ro: 100 - 100 = 0
    -- =================================================================
    esperado := jsonb_build_object(
      'PRUEBA Juan', jsonb_build_array(200000, 70000, 130000),
      'PRUEBA La del 3ro', jsonb_build_array(10000, 10000, 0));
    select jsonb_object_agg(nombre, jsonb_build_array(total_fiado_centavos, total_pagado_centavos, saldo_centavos))
      into obtenido
      from public.saldos_clientes;
    ok := obtenido = esperado;
    r_prueba := r_prueba || 'e) La vista de saldos da bien (como A)'::text;
    r_ok := r_ok || ok;
    r_det := r_det || ('[fiado, pagado, saldo] en centavos: ' || coalesce(obtenido::text, 'nada')
                       || case when ok then '' else ' / esperado: ' || esperado::text end);

    -- =================================================================
    -- f) Datos del diseño para celular: tope, medio de pago, alias y deuda del cuaderno
    -- =================================================================
    begin
      update public.clientes set tope_fiado_centavos = 2000000 where id = c_a1;
      get diagnostics filas = row_count;
      update public.kioscos set alias_transferencia = 'prueba.alias.a' where id = k_a;
      get diagnostics num = row_count;
      ok := filas = 1 and num = 1; msg := 'Guardados';
    exception when others then ok := false; msg := 'No se pudo guardar: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) A SÍ puede guardar el tope de un cliente y su alias'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    update public.clientes set tope_fiado_centavos = 100 where id = c_b1;
    get diagnostics filas = row_count;
    update public.kioscos set alias_transferencia = 'alias.intruso' where id = k_b;
    get diagnostics num = row_count;
    ok := filas = 0 and num = 0;
    r_prueba := r_prueba || 'f) A no puede cambiar el tope ni el ALIAS de B'::text;
    r_ok := r_ok || ok;
    r_det := r_det || format('Filas cambiadas: clientes %s, kioscos %s; esperado 0 y 0', filas, num);

    begin
      update public.clientes set tope_fiado_centavos = 0 where id = c_a1;
      ok := false; msg := 'Se guardó un tope cero (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    begin
      update public.kioscos set alias_transferencia = 'con espacios' where id = k_a;
      ok := false; msg := msg || ' / Se guardó un alias inválido (¡mal!)';
    exception when others then msg := msg || ' / ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) No se guardan topes en cero ni alias inválidos'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, medio_pago) values (k_a, c_a1, 'fiado', 100, 'efectivo');
      ok := false; msg := 'Un fiado aceptó medio de pago (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    begin
      insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, medio_pago) values (k_a, c_a1, 'pago', 100, 'cheque');
      ok := false; msg := msg || ' / Aceptó un medio que no existe (¡mal!)';
    exception when others then msg := msg || ' / ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) El medio de pago es efectivo o transferencia, y solo en pagos'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- Ni el administrador puede cambiar el medio de un pago, tampoco al anularlo.
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, medio_pago)
      values (k_a, c_a1, 'pago', 100, 'efectivo') returning id into m_medio;
    reset role;
    begin
      update public.movimientos set medio_pago = 'transferencia', anulado_en = now(), motivo_anulacion = 'x' where id = m_medio;
      ok := false; msg := 'Se pudo cambiar el medio (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    set local role authenticated;  -- de nuevo como A
    r_prueba := r_prueba || 'f) El medio de pago no se puede EDITAR, ni al anular'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      c_cuaderno := public.crear_cliente(k_a, 'PRUEBA Cuaderno', null, null, 2000000, 750000);
      select count(*) into num from public.movimientos
        where cliente_id = c_cuaderno and tipo = 'fiado' and monto_centavos = 750000 and nota = 'Deuda del cuaderno';
      select count(*) into num2 from public.saldos_clientes where cliente_id = c_cuaderno and saldo_centavos = 750000;
      ok := num = 1 and num2 = 1; msg := format('Movimientos: %s, saldo correcto: %s; esperado 1 y 1', num, num2);
    exception when others then ok := false; msg := 'No se pudo crear: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) La deuda del cuaderno queda como primer FIADO'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    -- Si la deuda es inválida no queda el cliente a medio crear.
    begin
      perform public.crear_cliente(k_a, 'PRUEBA A medias', null, null, null, -5);
      ok := false; msg := 'Aceptó una deuda negativa (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    ok := ok and not exists (select 1 from public.clientes where nombre = 'PRUEBA A medias');
    r_prueba := r_prueba || 'f) Si la deuda del cuaderno está mal, no se crea NADA'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    begin
      perform public.crear_cliente(k_b, 'PRUEBA Intruso', null, null, null, 100);
      ok := false; msg := 'Se pudo crear en el kiosco de B (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) A no puede dar de alta clientes en el kiosco de B'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;

    reset role;
    set local role anon;
    begin
      perform public.crear_cliente(k_a, 'PRUEBA Visitante');
      ok := false; msg := 'Un visitante pudo crear un cliente (¡mal!)';
    exception when others then ok := true; msg := 'Rechazado: ' || sqlerrm;
    end;
    r_prueba := r_prueba || 'f) Un visitante SIN LOGIN no puede dar de alta clientes'::text;
    r_ok := r_ok || ok; r_det := r_det || msg;
    reset role;
    set local role authenticated;  -- de nuevo como A

    -- Días sin pagar. Un cliente que saldó todo hace mucho y volvió a llevar hace 2 días
    -- lleva 2 días sin pagar, no meses. Si paga una parte, se cuenta desde ese pago.
    insert into public.clientes (kiosco_id, nombre) values (k_a, 'PRUEBA Días') returning id into c_dias;
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, fecha) values
      (k_a, c_dias, 'fiado', 1000, now() - interval '90 days'),
      (k_a, c_dias, 'pago',  1000, now() - interval '80 days');
    ok := (select sin_pagar_desde is null from public.saldos_clientes where cliente_id = c_dias);
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, fecha) values
      (k_a, c_dias, 'fiado', 1000, now() - interval '20 days'),
      (k_a, c_dias, 'fiado', 1000, now() - interval '10 days');
    ok := ok and (select sin_pagar_desde = now() - interval '20 days' and ultimo_fiado = now() - interval '10 days'
                  from public.saldos_clientes where cliente_id = c_dias);
    insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, fecha) values
      (k_a, c_dias, 'pago', 500, now() - interval '5 days');
    ok := ok and (select sin_pagar_desde = now() - interval '5 days' from public.saldos_clientes where cliente_id = c_dias);
    r_prueba := r_prueba || 'f) Los días sin pagar se cuentan bien'::text;
    r_ok := r_ok || ok;
    r_det := r_det || 'Al día: vacío. Vuelve a deber: desde ese fiado. Paga una parte: desde ese pago'::text;

    -- ---------------------------------------------------------------
    -- g) Límites: aunque alguien se saltee la web, la base no acepta textos ni montos enormes.
    -- ---------------------------------------------------------------
    declare
      intento text;
      intentos text[] := array[
        format('update public.kioscos set nombre = repeat(''x'', 81) where id = %L', k_a),
        format('insert into public.clientes (kiosco_id, nombre) values (%L, repeat(''x'', 81))', k_a),
        format('insert into public.clientes (kiosco_id, nombre, telefono) values (%L, ''PRUEBA'', repeat(''1'', 31))', k_a),
        format('insert into public.clientes (kiosco_id, nombre, nota) values (%L, ''PRUEBA'', repeat(''x'', 301))', k_a),
        format('insert into public.clientes (kiosco_id, nombre, tope_fiado_centavos) values (%L, ''PRUEBA'', 1000000001)', k_a),
        format('insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, nota) values (%L, %L, ''fiado'', 100, repeat(''x'', 201))', k_a, c_a1),
        format('insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos) values (%L, %L, ''fiado'', 1000000001)', k_a, c_a1),
        format('update public.movimientos set anulado_en = now(), motivo_anulacion = repeat(''x'', 201) where id = %L', m_a1)
      ];
    begin
      num := 0;
      foreach intento in array intentos loop
        begin
          execute intento;
        exception when check_violation then num := num + 1;
        end;
      end loop;
      r_prueba := r_prueba || 'g) La base rechaza textos y montos ENORMES'::text;
      r_ok := r_ok || (num = array_length(intentos, 1));
      r_det := r_det || format('Rechazados: %s de %s', num, array_length(intentos, 1));

      begin
        insert into public.clientes (kiosco_id, nombre, telefono, nota, tope_fiado_centavos)
          values (k_a, repeat('ñ', 80), repeat('1', 30), repeat('ñ', 300), 1000000000) returning id into c_dias;
        insert into public.movimientos (kiosco_id, cliente_id, tipo, monto_centavos, nota)
          values (k_a, c_dias, 'fiado', 1000000000, repeat('ñ', 200));
        ok := true; msg := 'Aceptado';
      exception when others then ok := false; msg := 'Rechazó algo permitido: ' || sqlerrm;
      end;
      r_prueba := r_prueba || 'g) Lo que entra justo en el límite se puede guardar'::text;
      r_ok := r_ok || ok; r_det := r_det || msg;
    end;

    -- ---------------------------------------------------------------
    -- Fin: forzamos un error para que se deshaga todo lo de prueba.
    -- ---------------------------------------------------------------
    raise exception 'FIN_PRUEBAS';
  exception
    when others then
      if sqlerrm <> 'FIN_PRUEBAS' then
        r_prueba := r_prueba || 'ERROR inesperado (las pruebas se cortaron)'::text;
        r_ok := r_ok || false;
        r_det := r_det || sqlerrm;
      end if;
  end;

  return query
    select i, r_prueba[i], case when r_ok[i] then 'OK' else 'FALLÓ' end, r_det[i]
    from generate_subscripts(r_prueba, 1) as i;
end;
$$;

select * from pg_temp.pruebas_fiado();
