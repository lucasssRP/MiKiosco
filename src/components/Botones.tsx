import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

// Estilos de botón compartidos, para que todos se vean igual y se adapten en un solo lugar.
export type VarianteBoton = "principal" | "secundario" | "fiado" | "pago" | "peligro" | "whatsapp";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-lg font-bold focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-500";

const variantes: Record<VarianteBoton, string> = {
  principal: "bg-blue-700 text-white hover:bg-blue-800 focus:ring-blue-300",
  secundario: "border-2 border-gray-700 bg-white text-gray-900 hover:bg-gray-100 focus:ring-gray-300",
  fiado: "bg-red-700 text-white hover:bg-red-800 focus:ring-red-300",
  pago: "bg-green-700 text-white hover:bg-green-800 focus:ring-green-300",
  peligro: "border-2 border-red-700 bg-white text-red-800 hover:bg-red-50 focus:ring-red-200",
  whatsapp: "bg-emerald-700 text-white hover:bg-emerald-800 focus:ring-emerald-300",
};

export function claseBoton(variante: VarianteBoton = "principal", extra = "") {
  return `${base} ${variantes[variante]} ${extra}`;
}

export function Boton({
  variante = "principal",
  className = "",
  type = "button",
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: VarianteBoton }) {
  return <button type={type} className={claseBoton(variante, className)} {...resto} />;
}

export function BotonLink({
  variante = "principal",
  className = "",
  ...resto
}: ComponentProps<typeof Link> & { variante?: VarianteBoton }) {
  return <Link className={claseBoton(variante, className)} {...resto} />;
}
