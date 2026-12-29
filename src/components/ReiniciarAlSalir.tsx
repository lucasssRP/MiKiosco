"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

// Next.js recuerda lo escrito en las últimas pantallas visitadas. Para anotar plata eso es
// peligroso: al volver aparecería el monto anterior y se podría guardar dos veces.
// Lo que va adentro de este componente empieza de cero cada vez que salís de la pantalla.
export function ReiniciarAlSalir({ children }: { children: ReactNode }) {
  const [visita, setVisita] = useState(0);
  useLayoutEffect(() => () => setVisita((v) => v + 1), []);
  return <Fragment key={visita}>{children}</Fragment>;
}
