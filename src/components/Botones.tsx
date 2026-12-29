import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

// Estilos de botón compartidos, para que todos se vean igual y se adapten en un solo lugar.
export type VarianteBoton = "principal" | "secundario" | "fiado" | "pago" | "peligro" | "whatsapp";
export type TamanoBoton = "grande" | "mitad" | "mediano" | "chico";

// Todo lo que se toca mide 44 px de alto o más.
const base =
  "inline-flex items-center justify-center text-center cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-azul disabled:cursor-not-allowed disabled:border-borde disabled:bg-tecla disabled:text-gris";

const tamanos: Record<TamanoBoton, string> = {
  grande: "min-h-15 gap-2.5 rounded-2xl px-4 text-19 font-bold",
  mitad: "min-h-15 flex-1 rounded-2xl px-2 text-17 font-bold", // Dos botones grandes, uno al lado del otro.
  mediano: "min-h-13 gap-2.5 rounded-2xl px-4 text-16 font-semibold",
  chico: "min-h-11 gap-2 rounded-xl px-3.5 text-15 font-semibold",
};

const variantes: Record<VarianteBoton, string> = {
  principal: "bg-azul text-white hover:bg-azul-oscuro",
  fiado: "bg-azul text-white hover:bg-azul-oscuro",
  pago: "bg-verde text-white hover:bg-verde-oscuro",
  secundario: "border-[1.5px] border-borde bg-white text-tinta hover:bg-tecla",
  peligro: "border-[1.5px] border-rojo bg-white text-rojo hover:bg-rojo-suave",
  whatsapp: "border-[1.5px] border-verde bg-white text-verde hover:bg-verde-suave",
};

export function claseBoton(variante: VarianteBoton = "principal", tamano: TamanoBoton = "grande", extra = "") {
  return `${base} ${tamanos[tamano]} ${variantes[variante]} ${extra}`;
}

type Estilo = { variante?: VarianteBoton; tamano?: TamanoBoton };

export function Boton({
  variante,
  tamano,
  className = "",
  type = "button",
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & Estilo) {
  return <button type={type} className={claseBoton(variante, tamano, className)} {...resto} />;
}

export function BotonLink({ variante, tamano, className = "", ...resto }: ComponentProps<typeof Link> & Estilo) {
  return <Link className={claseBoton(variante, tamano, className)} {...resto} />;
}
