import Link from "next/link";
import type { ReactNode } from "react";
import { IconoVolver } from "@/components/Iconos";

// Marco de cada pantalla de la libreta (cuenta, anotar, pagar, etc.).
// En el celular ocupa toda la pantalla; en computadora va a la derecha de la lista.
export function Pantalla({
  volverA,
  titulo,
  detalle,
  accion,
  children,
}: {
  volverA: string;
  titulo: ReactNode;
  detalle?: ReactNode;
  accion?: ReactNode; // Botón chico arriba a la derecha.
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full flex-1 flex-col lg:min-h-0 lg:max-w-2xl">
      <header className="flex items-center gap-3 px-5 pt-4 pb-3">
        <Link
          href={volverA}
          aria-label="Volver"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-azul-suave text-azul hover:bg-tecla-borrar"
        >
          <IconoVolver />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-21 leading-[1.2] font-bold break-words">{titulo}</h1>
          {detalle && <p className="text-14 break-words text-gris">{detalle}</p>}
        </div>
        {accion}
      </header>
      {children}
    </div>
  );
}

// Lugar del botón principal: siempre a mano, abajo de la pantalla.
export function BarraInferior({ children, className = "bg-white" }: { children: ReactNode; className?: string }) {
  return <div className={`sticky bottom-0 z-10 mt-auto px-5 pt-3 pb-6 ${className}`}>{children}</div>;
}
