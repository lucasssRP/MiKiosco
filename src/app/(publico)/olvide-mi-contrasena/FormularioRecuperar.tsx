"use client";

import { useActionState, useState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { pedirRecuperacion, type EstadoFormulario } from "@/lib/acciones/cuenta";

export function FormularioRecuperar() {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(pedirRecuperacion, {});
  const [email, setEmail] = useState("");

  if (estado.exito) return <MensajeFormulario tipo="exito">{estado.exito}</MensajeFormulario>;

  return (
    <form action={accion} className="flex flex-col gap-5">
      <p className="text-lg">Escribí el email de tu cuenta y te mandamos un link para elegir una contraseña nueva.</p>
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
      <BotonPrincipal textoEnviando="Enviando…">Mandarme el link</BotonPrincipal>
    </form>
  );
}
