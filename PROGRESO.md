# Progreso del módulo de fiado

Última actualización: 29/12/2026.

## App instalable (29/12/2026)

- **Ícono elegido por Lucas:** el toldo de kiosco. Nombre en el celular: "MiKiosco".
- **Qué hace:** se instala desde el navegador y abre a pantalla completa. Necesita internet.
- **Falta publicarla:** sin un link `https`, Android solo crea un acceso directo que abre el navegador.
- **Dónde publicarla (a decidir):** el plan gratis de Vercel es solo para uso personal o no comercial.
  Propuesta: Netlify.
- **A revisar al publicar:** en iPhone, la app instalada no comparte la sesión con Safari, así que el
  link de "recuperar contraseña" pedido desde la app puede no andar al abrirse en Safari.

## Rediseño para celular (29/12/2026)

Las 6 pantallas del diseño, un commit por pantalla, y una migración nueva
(`20261229120000_tope_medio_alias.sql`), que **hay que aplicar en Supabase antes de usar esta versión**.
Donde esto y lo de más abajo no coincidan, vale esto.

Decisiones para revisar:

- **Días sin pagar:** desde el último pago; si con ese pago quedó al día, desde el primer fiado
  posterior. En rojo a partir de 30 días.
- **Tope de fiado:** solo avisa (cerca = 80 %). Deja guardar igual.
- **Agregados que el dibujo no tenía:** "Editar" en la cuenta, "Mi kiosco" (alias y Salir) tocando el
  nombre del kiosco, "Mostrar archivados" al final de la lista, y tocar un movimiento para anularlo.
- **La nota del cliente** se carga desde "Editar". La nota de un pago, solo en computadora.
- **WhatsApp:** firma con el nombre del kiosco, y saluda sin lo que está entre paréntesis
  ("Marta (la del 3°)" → "Marta"). Revisar los textos "Cortito" y "Más firme".
- **"Fiado en total / Pagó"** ya no se muestra en la cuenta, porque el diseño no lo tiene.

## Qué está terminado

Todo el alcance pedido, en este orden (un commit por parte):

1. **Inicio con la lista de clientes**: arriba "Lo que te deben", buscador (por nombre, sin importar
   tildes ni mayúsculas, o por teléfono) y clientes ordenados por mayor deuda. Los archivados solo
   aparecen marcando "Mostrar archivados".
2. **Alta y edición de cliente**: nombre o apodo obligatorio, teléfono y nota opcionales. Desde
   "Editar" se puede archivar (y volver a activar).
3. **Detalle del cliente**: saldo grande ("Te debe", "Está al día" o "Tiene a favor"), total fiado y
   pagado, e historial con los anulados tachados y su motivo.
4. **Anotar fiado y Registrar pago**: monto en formato argentino, nota opcional, Enter guarda.
5. **Anular un movimiento**: ventanita de confirmación que pide el motivo.
6. **Recordar por WhatsApp**: abre wa.me con el mensaje escrito (nombre, kiosco y saldo).

Diseño de escritorio: lista a la izquierda, detalle a la derecha, en la misma pantalla.

**Pruebas:** 18 de lógica (`npm test`) y 7 de punta a punta con Playwright (`npm run e2e`), todas
pasando. Además corrí las pruebas de seguridad de la base contra un Supabase local:
`pruebas_fiado.sql` (19 OK) y `pruebas_cuentas_reales.sql` (todas OK). Ver `pruebas/COMO_PROBAR.md`.

**La base no cambió**: no hizo falta ninguna migración nueva ni tocar la seguridad (RLS).

## Decisiones que tomé por mi cuenta (para revisar)

- **"Lo que te deben"** suma solo las deudas. Un cliente con saldo a favor no achica el total.
  Los archivados que deben **sí** cuentan (la plata se sigue debiendo), y abajo del total aparece
  "Incluye $ X de clientes archivados".
- **Pagar de más está permitido:** el cliente queda con saldo "a favor" (en verde).
- **Monto máximo por movimiento: $ 10.000.000**, para frenar errores de tipeo (un cero de más).
- **Formato del monto:** el punto separa miles y la coma los centavos ("18.500", "1.234,50").
  "1500.5" también se entiende como $ 1.500,50. Los centavos solo se muestran si hay.
- **A un cliente archivado no se le puede anotar nada:** hay que volver a activarlo (un botón).
- **Archivar no pide confirmación**, porque se puede deshacer. Anular sí, porque no.
- **Atajos de teclado** en la ficha del cliente: F abre "Anotar fiado" y P "Registrar pago".
  Escape cancela.
- **WhatsApp:** el teléfono se pasa a formato internacional argentino (54 9 + área + número, sin
  el 0 ni el 15). Si no tiene teléfono, si el número está incompleto (falta el código de área) o si
  no debe nada, el botón queda gris con la explicación. Mensaje:
  "¡Hola Juan! Te escribo de Kiosco Don Pepe para recordarte que tenés un saldo pendiente de
  $ 18.500. Cuando puedas, pasá a saldarlo. ¡Gracias!"
- **Fechas** siempre en hora de Argentina, formato 14/12/2026 20:37. La fecha del movimiento la pone
  la base (el momento en que se anota); por ahora no se puede elegir otra.
- **El buscador filtra en el navegador**, al instante, porque un kiosco tiene pocos cientos de clientes.
- **Dependencia nueva:** solo `@playwright/test` (de desarrollo, para las pruebas de punta a punta;
  versión fija 1.63.0). Las pruebas de lógica usan el probador que ya trae Node.
- **Arreglos chicos en lo que ya estaba:** la conexión al servidor ahora lee las cookies antes que
  las claves (así `npm run build` no falla si no hay `.env.local`) y avisa a Next que sigue una
  consulta (sacaba un error rojo en modo desarrollo).

## Pendiente / ideas para más adelante

- Elegir la fecha de un fiado (por ejemplo, anotar hoy algo de ayer).
- Ver la lista de clientes en el celular (la pantalla ya se apila en pantallas chicas, falta pulirla).
- Si un kiosco llega a tener miles de clientes, mover el buscador al servidor.
- Las pruebas de punta a punta necesitan Docker; en tu compu con Windows no hace falta correrlas.

## Qué deberías revisar vos

- Las decisiones de arriba, sobre todo: archivados en el total, pagar de más, el tope de $ 10.000.000
  y el texto del mensaje de WhatsApp.
- Probar en tu compu con tu Supabase real (pasos en el resumen del PR). Usá clientes que empiecen
  con "PRUEBA": como la base no deja borrar, después los podés archivar.
