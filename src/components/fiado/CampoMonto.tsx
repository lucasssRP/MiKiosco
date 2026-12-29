"use client";

import { useEffect, useRef, type ChangeEvent } from "react";
import { flushSync } from "react-dom";
import { Campo } from "@/components/Formulario";
import { acomodarMonto } from "@/lib/montos";

// Campos para escribir plata: muestran el signo $ y acomodan los puntos mientras se escribe.
// `texto` va sin el signo: "18.500".

type Props = { texto: string; alCambiar: (texto: string) => void };

const conSigno = (texto: string) => (texto ? `$\u00a0${texto}` : "");

function alEscribir(e: ChangeEvent<HTMLInputElement>, { texto, alCambiar }: Props) {
  const campo = e.target;
  const desdeElFinal = campo.value.length - (campo.selectionStart ?? campo.value.length);
  flushSync(() => alCambiar(acomodarMonto(texto, campo.value)));
  // Al poner los puntos, el navegador manda el cursor al final: lo devolvemos a donde estaba.
  const lugar = Math.max(0, campo.value.length - desdeElFinal);
  campo.setSelectionRange(lugar, lugar);
}

// El monto en grande de "Anotar fiado" y "Registrar pago". En la computadora se escribe con el
// teclado. En el celular no abre el del teléfono (inputMode "none"): se usa el de la pantalla.
export function CampoMonto({ className, ...monto }: Props & { className: string }) {
  const campo = useRef<HTMLInputElement>(null);
  const valor = conSigno(monto.texto);

  // Cada vez que se entra a la pantalla, el cursor va al monto (autoFocus solo sirve la primera vez).
  useEffect(() => campo.current?.focus(), []);

  return (
    <input
      ref={campo}
      name="monto"
      aria-label="Monto en pesos"
      inputMode="none"
      autoComplete="off"
      placeholder={"$\u00a00"}
      value={valor}
      onChange={(e) => alEscribir(e, monto)}
      className={`block w-full bg-transparent text-center leading-[1.15] font-extrabold tracking-[-0.02em] outline-none placeholder:text-current placeholder:opacity-40 ${
        valor.length > 10 ? "py-2.5 text-40" : "text-60"
      } ${className}`}
    />
  );
}

// Un monto dentro de un formulario común (tope, deuda del cuaderno), con el teclado del teléfono.
export function CampoPesos({
  texto,
  alCambiar,
  ...resto
}: Props & { etiqueta: string; name: string; ayuda?: string; placeholder?: string }) {
  return (
    <Campo
      inputMode="decimal"
      autoComplete="off"
      value={conSigno(texto)}
      onChange={(e) => alEscribir(e, { texto, alCambiar })}
      {...resto}
    />
  );
}
