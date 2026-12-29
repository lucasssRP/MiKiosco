import type { ReactNode } from "react";

// Hoja de cuaderno: la línea roja del margen a la izquierda y, abajo de lo escrito,
// renglones vacíos hasta el final de la pantalla.
export function Cuaderno({ children, renglon }: { children: ReactNode; renglon: "alto" | "bajo" }) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-18 z-1 w-[1.5px] bg-margen" />
      {children}
      <div aria-hidden="true" className={`flex-1 ${renglon === "alto" ? "renglones-18" : "renglones-16"}`} />
    </div>
  );
}
