"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { acomodarMonto } from "@/lib/montos";

// El monto en grande. Es un campo de verdad: en la computadora se escribe con el teclado.
// En el celular no abre el teclado del teléfono (inputMode "none"): se usa el de la pantalla.
export function CampoMonto({
  texto,
  alCambiar,
  className,
}: {
  texto: string;
  alCambiar: (texto: string) => void;
  className: string;
}) {
  const campo = useRef<HTMLInputElement>(null);
  const cursorDesdeElFinal = useRef<number | null>(null);
  const valor = texto ? `$\u00a0${texto}` : "";

  // Cada vez que se entra a la pantalla, el cursor va al monto (autoFocus solo sirve la primera vez).
  useEffect(() => campo.current?.focus(), []);

  // Al poner los puntos, el navegador mandaría el cursor al final: lo dejamos donde estaba.
  useLayoutEffect(() => {
    if (cursorDesdeElFinal.current === null || document.activeElement !== campo.current) return;
    const lugar = Math.max(0, valor.length - cursorDesdeElFinal.current);
    campo.current?.setSelectionRange(lugar, lugar);
    cursorDesdeElFinal.current = null;
  }, [valor]);

  return (
    <input
      ref={campo}
      name="monto"
      aria-label="Monto en pesos"
      inputMode="none"
      autoComplete="off"
      placeholder={"$\u00a00"}
      value={valor}
      onChange={(e) => {
        cursorDesdeElFinal.current = e.target.value.length - (e.target.selectionStart ?? e.target.value.length);
        alCambiar(acomodarMonto(texto, e.target.value));
      }}
      className={`block w-full bg-transparent text-center leading-[1.15] font-extrabold tracking-[-0.02em] outline-none placeholder:text-current placeholder:opacity-40 ${
        valor.length > 10 ? "py-2.5 text-40" : "text-60"
      } ${className}`}
    />
  );
}
