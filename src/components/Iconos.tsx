import type { ReactNode } from "react";

// Dibujos de línea, todos con el mismo trazo. Son decorativos: el texto lo pone cada botón.
function Icono({ children, className = "size-5.5" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

type Props = { className?: string };

export const IconoVolver = (p: Props) => <Icono {...p}><path d="M15 5l-7 7 7 7" /></Icono>;
export const IconoSiguiente = (p: Props) => <Icono {...p}><path d="M9 5l7 7-7 7" /></Icono>;
export const IconoMas = (p: Props) => <Icono {...p}><path d="M12 5v14M5 12h14" /></Icono>;
export const IconoBuscar = (p: Props) => <Icono {...p}><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" /></Icono>;
export const IconoNuevoCliente = (p: Props) => (
  <Icono {...p}><path d="M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M19 8v6M16 11h6" /></Icono>
);
export const IconoWhatsApp = (p: Props) => <Icono {...p}><path d="M4 20l1.4-4A8 8 0 1 1 8.5 18.8z" /></Icono>;
export const IconoEditar = (p: Props) => <Icono {...p}><path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z" /></Icono>;
export const IconoBorrar = (p: Props) => (
  <Icono {...p}><path d="M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5" /></Icono>
);
