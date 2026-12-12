-- Paso 2.4: vista de saldos.
-- Por cada cliente: total fiado, total pagado y saldo (lo que debe), sin contar anulados.
-- security_invoker = true: la vista respeta la seguridad por fila de quien consulta.

create view public.saldos_clientes
with (security_invoker = true)
as
select
  c.id        as cliente_id,
  c.kiosco_id,
  c.nombre,
  c.activo,
  coalesce(sum(m.monto_centavos) filter (where m.tipo = 'fiado'), 0)::bigint as total_fiado_centavos,
  coalesce(sum(m.monto_centavos) filter (where m.tipo = 'pago'), 0)::bigint  as total_pagado_centavos,
  coalesce(sum(case when m.tipo = 'fiado' then m.monto_centavos
                    else -m.monto_centavos end), 0)::bigint                  as saldo_centavos
from public.clientes c
left join public.movimientos m
  on m.cliente_id = c.id
 and m.kiosco_id = c.kiosco_id
 and m.anulado_en is null
group by c.id, c.kiosco_id, c.nombre, c.activo;

revoke all on public.saldos_clientes from anon, authenticated;
grant select on public.saldos_clientes to authenticated;
