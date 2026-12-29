# Cómo aplicar la base de datos en Supabase

No hace falta instalar nada. Se hace todo desde la página de Supabase.

## 1. Crear las tablas (una sola vez)

1. Entrá a https://supabase.com/dashboard y abrí tu proyecto.
2. En el menú de la izquierda, tocá **SQL Editor**.
3. Tocá **New query** (o el "+") para tener una hoja en blanco.
4. Abrí en tu compu el primer archivo de `supabase/migrations/` (con el Bloc de notas sirve),
   copiá todo, pegalo en el SQL Editor y tocá **Run** (o Ctrl + Enter).
   Tiene que decir **Success. No rows returned**.
5. Repetí con cada archivo, **en este orden** (el número del nombre marca el orden):
   1. `20261212190000_tablas_fiado.sql`
   2. `20261212190100_reglas_fiado.sql`
   3. `20261212190200_seguridad_fiado.sql`
   4. `20261212190300_vista_saldos.sql`
   5. `20261229120000_tope_medio_alias.sql` (tope de fiado, medio de pago y alias)
   6. `20261229220000_limites.sql` (largo máximo de los textos y monto máximo)

Si ya habías aplicado las anteriores, corré solamente las que te falten. No borran ni cambian nada de lo anotado.

Si alguno da error, frená y copiá el mensaje: no sigas con el siguiente.
Si te aparece un cartel de confirmación de Supabase, leelo y avisá antes de aceptar.

Para ver que quedaron: en el menú de la izquierda, **Table Editor**. Tienen que aparecer
`kioscos`, `clientes` y `movimientos` (vacías) y cada una con el candado de RLS activado.

## 2. Correr las pruebas

1. SQL Editor > **New query**.
2. Pegá todo `supabase/pruebas/pruebas_fiado.sql` y tocá **Run**.
3. Abajo aparece una tabla con 31 filas. En la columna `resultado` tienen que decir todas **OK**.

## 3. Borrar los datos de prueba

No hace falta: el script crea los usuarios y kioscos de prueba, prueba todo, y al final
**deshace todo** solo (como un "Ctrl + Z" de la base). Para comprobarlo, corré esto:

```sql
select
  (select count(*) from public.kioscos  where nombre like 'PRUEBA%') as kioscos_de_prueba,
  (select count(*) from auth.users      where email like '%@mikiosco.test') as usuarios_de_prueba;
```

Los dos números tienen que dar **0**. También podés mirar en **Authentication > Users**:
no tienen que aparecer usuarios `prueba-a@mikiosco.test` ni `prueba-b@mikiosco.test`.

Ojo: la base no deja borrar kioscos, clientes ni movimientos (es a propósito). Por eso las
pruebas nunca guardan nada de verdad.

## 4. Pruebas con cuentas reales (paso 3: login)

Sirven para comprobar la seguridad con usuarios creados desde la web, no inventados.

1. En la web, creá 2 cuentas (por ejemplo `tuemail+prueba1@gmail.com` y `tuemail+prueba2@gmail.com`)
   y en cada una creá su kiosco.
2. SQL Editor > **New query**, pegá todo `supabase/pruebas/pruebas_cuentas_reales.sql` y tocá **Run**.
3. Aparecen 6 pruebas por cada cuenta con kiosco. Tienen que decir todas **OK**.

Igual que el otro script, no guarda nada: al final deshace todo.
