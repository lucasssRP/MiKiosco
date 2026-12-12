"use client";

import { useActionState, useState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { ingresar, type EstadoFormulario } from "@/lib/acciones/cuenta";

export function FormularioIngresar() {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(ingresar, {});
  const [email, setEmail] = useState("");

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
      <Campo etiqueta="Contraseña" name="contrasena" type="password" autoComplete="current-password" required />
      <BotonPrincipal textoEnviando="Ingresando…">Ingresar</BotonPrincipal>
    </form>
  );
}
