"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Lugar de la lista de clientes. En computadora está siempre, a la izquierda.
// En el celular solo se ve en el inicio, para que cada pantalla tenga todo el lugar.
export function ZonaLista({ children }: { children: ReactNode }) {
  const enInicio = usePathname() === "/";
  return (
    <aside
      className={`${enInicio ? "flex" : "hidden lg:flex"} min-w-0 flex-1 flex-col lg:col-start-1 lg:row-start-1 lg:overflow-y-auto lg:border-r lg:border-renglon`}
    >
      {children}
    </aside>
  );
}
