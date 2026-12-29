-- Límites de largo y de monto, los mismos que ya controla la web.
-- Sin esto, alguien con cuenta podría saltearse la web y llenar la base con textos enormes.
-- No cambia ni borra nada de lo anotado. Si algo ya guardado no cumpliera, da error y no cambia nada.

begin;

alter table public.kioscos
  add constraint kioscos_nombre_largo check (char_length(nombre) <= 80);

alter table public.clientes
  add constraint clientes_nombre_largo check (char_length(nombre) <= 80),
  add constraint clientes_telefono_largo check (char_length(telefono) <= 30),
  add constraint clientes_nota_largo check (char_length(nota) <= 300),
  add constraint clientes_tope_maximo check (tope_fiado_centavos <= 1000000000);  -- $ 10.000.000

alter table public.movimientos
  add constraint movimientos_nota_largo check (char_length(nota) <= 200),
  add constraint movimientos_motivo_largo check (char_length(motivo_anulacion) <= 200),
  add constraint movimientos_monto_maximo check (monto_centavos <= 1000000000);  -- $ 10.000.000

commit;
