"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { elegirNuevaContrasena, type EstadoFormulario } from "@/lib/acciones/cuenta";
import { LARGO_MINIMO_CONTRASENA } from "@/lib/erroresAuth";

export function FormularioNuevaContrasena() {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(elegirNuevaContrasena, {});

  if (estado.exito) {
    return (
      <div className="flex flex-col gap-5">
        <MensajeFormulario tipo="exito">{estado.exito}</MensajeFormulario>
        <Link href="/" className="font-semibold text-azul underline">
          Ir al inicio
        </Link>
      </div>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-5">
      {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
      <Campo
        etiqueta="Contraseña nueva"
        name="contrasena"
        type="password"
        autoComplete="new-password"
        required
        autoFocus
        minLength={LARGO_MINIMO_CONTRASENA}
        ayuda={`Al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`}
      />
      <Campo
        etiqueta="Repetí la contraseña nueva"
        name="contrasena_repetida"
        type="password"
        autoComplete="new-password"
        required
        minLength={LARGO_MINIMO_CONTRASENA}
      />
      <BotonPrincipal textoEnviando="Guardando…">Guardar contraseña</BotonPrincipal>
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
        Volver sin cambiarla
      </Link>
    </form>
  );
}
