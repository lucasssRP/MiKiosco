"use client";

import { useActionState, useState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { crearCuenta, type EstadoFormulario } from "@/lib/acciones/cuenta";
import { LARGO_MINIMO_CONTRASENA } from "@/lib/erroresAuth";

export function FormularioCrearCuenta() {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(crearCuenta, {});
  const [email, setEmail] = useState("");

  if (estado.exito) return <MensajeFormulario tipo="exito">{estado.exito}</MensajeFormulario>;

  return (
    <form action={accion} className="flex flex-col gap-5">
      {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
      <Campo
        etiqueta="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        autoFocus
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Campo
        etiqueta="Contraseña"
        name="contrasena"
        type="password"
        autoComplete="new-password"
        required
        minLength={LARGO_MINIMO_CONTRASENA}
        ayuda={`Al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`}
      />
      <Campo
        etiqueta="Repetí la contraseña"
        name="contrasena_repetida"
        type="password"
        autoComplete="new-password"
        required
        minLength={LARGO_MINIMO_CONTRASENA}
      />
      <BotonPrincipal textoEnviando="Creando cuenta…">Crear cuenta</BotonPrincipal>
    </form>
  );
}
