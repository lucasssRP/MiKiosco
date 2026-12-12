import type { ReactNode } from "react";

type Props = {
  tipo: "exito" | "error" | "info";
  titulo: string;
  children?: ReactNode;
};

const estilos = {
  exito: "border-green-700 bg-green-50 text-green-900",
  error: "border-red-700 bg-red-50 text-red-900",
  info: "border-gray-400 bg-gray-50 text-gray-800",
};

// Tarjeta para mostrar un mensaje destacado (éxito, error o información).
export function Aviso({ tipo, titulo, children }: Props) {
  return (
    <div role="status" className={`w-full max-w-2xl rounded-2xl border-4 p-8 ${estilos[tipo]}`}>
      <p className="text-3xl font-bold">{titulo}</p>
      {children && <div className="mt-3 text-xl">{children}</div>}
    </div>
  );
}
