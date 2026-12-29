import type { ButtonHTMLAttributes } from "react";

// Botón chico con borde: atajos de monto ("+ $ 500") y opciones para elegir ("Efectivo").
// Con `elegido` se marca en azul. Se reparten el ancho según el largo del texto.
export function BotonOpcion({ elegido, ...resto }: ButtonHTMLAttributes<HTMLButtonElement> & { elegido?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={elegido}
      className={`h-11 flex-auto cursor-pointer rounded-xl border-[1.5px] px-2 text-15 font-semibold normal-nums whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-azul ${
        elegido ? "border-azul bg-azul-suave text-azul" : "border-borde bg-white hover:bg-tecla"
      }`}
      {...resto}
    />
  );
}
