"use client";

import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { claseBoton, type VarianteBoton } from "./Botones";

// Piezas reutilizables para todos los formularios de la app.

export const claseCampo =
  "w-full border-[1.5px] border-borde bg-white normal-nums text-tinta placeholder:text-gris focus:border-azul focus:outline-2 focus:outline-azul";

type PropsCampo = InputHTMLAttributes<HTMLInputElement> & {
  etiqueta: string;
  ayuda?: string;
  name: string;
};

// Un campo con su etiqueta arriba, texto grande y buen contraste.
export function Campo({ etiqueta, ayuda, name, autoFocus, ...resto }: PropsCampo) {
  const campo = useRef<HTMLInputElement>(null);
  // autoFocus de React solo sirve la primera vez; así funciona cada vez que se entra a la pantalla.
  useEffect(() => {
    if (autoFocus) campo.current?.focus();
  }, [autoFocus]);

  const idAyuda = ayuda ? `${name}-ayuda` : undefined;
  return (
    <label className="flex flex-col gap-1.5 text-left">
      <span className="text-15 font-semibold">{etiqueta}</span>
      <input
        ref={campo}
        name={name}
        aria-describedby={idAyuda}
        className={`${claseCampo} h-13.5 rounded-[14px] px-4 text-17`}
        {...resto}
      />
      {ayuda && (
        <span id={idAyuda} className="text-13 text-gris">
          {ayuda}
        </span>
      )}
    </label>
  );
}

// Botón principal. Mientras se envía el formulario muestra otro texto y no se puede volver a tocar.
export function BotonPrincipal({
  children,
  textoEnviando,
  variante = "principal",
}: {
  children: ReactNode;
  textoEnviando: string;
  variante?: VarianteBoton;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={claseBoton(variante, "grande", "w-full")}>
      {pending ? textoEnviando : children}
    </button>
  );
}

// Mensaje dentro de un formulario (error en rojo o aviso de éxito en verde).
export function MensajeFormulario({ tipo, children }: { tipo: "error" | "exito"; children: ReactNode }) {
  const estilo =
    tipo === "error" ? "border-rojo bg-rojo-suave text-rojo" : "border-verde bg-verde-suave text-verde-oscuro";
  return (
    <p role="alert" className={`rounded-xl border-[1.5px] px-4 py-3 text-left text-15 font-medium ${estilo}`}>
      {children}
    </p>
  );
}
