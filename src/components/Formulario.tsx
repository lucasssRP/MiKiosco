"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useFormStatus } from "react-dom";

// Piezas reutilizables para todos los formularios de la app.

type PropsCampo = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
  ayuda?: string;
  name: string;
};

// Un campo con su etiqueta arriba, texto grande y buen contraste.
export function Campo({ etiqueta, ayuda, name, ...resto }: PropsCampo) {
  const idAyuda = ayuda ? `${name}-ayuda` : undefined;
  return (
    <label className="flex flex-col gap-2 text-left">
      <span className="text-xl font-semibold">{etiqueta}</span>
      <input
        name={name}
        aria-describedby={idAyuda}
        className="w-full rounded-xl border-2 border-gray-400 px-4 py-3 text-xl focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
        {...resto}
      />
      {ayuda && (
        <span id={idAyuda} className="text-base text-gray-600">
          {ayuda}
        </span>
      )}
    </label>
  );
}

// Botón principal. Mientras se envía el formulario muestra otro texto y no se puede volver a tocar.
export function BotonPrincipal({ children, textoEnviando }: { children: ReactNode; textoEnviando: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-blue-700 px-6 py-4 text-xl font-bold text-white hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:bg-gray-500"
    >
      {pending ? textoEnviando : children}
    </button>
  );
}

// Mensaje dentro de un formulario (error en rojo o aviso de éxito en verde).
export function MensajeFormulario({ tipo, children }: { tipo: "error" | "exito"; children: ReactNode }) {
  const estilo =
    tipo === "error" ? "border-red-700 bg-red-50 text-red-900" : "border-green-700 bg-green-50 text-green-900";
  return (
    <p role="alert" className={`rounded-xl border-2 px-4 py-3 text-left text-lg ${estilo}`}>
      {children}
    </p>
  );
}
