"use client";

import { useActionState, useState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { cambiarAlias } from "@/lib/acciones/kiosco";
import type { EstadoFormulario } from "@/lib/acciones/cuenta";

// Alias para transferencias: se usa en los recordatorios de WhatsApp.
export function FormularioAlias({ alias }: { alias: string | null }) {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(cambiarAlias, {});
  const [texto, setTexto] = useState(alias ?? "");
  return (
    <form action={accion} className="flex flex-col gap-4">
      {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
      {estado.exito && <MensajeFormulario tipo="exito">{estado.exito}</MensajeFormulario>}
      <Campo
        etiqueta="Tu alias para transferencias (opcional)"
        name="alias"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={20}
        placeholder="Ej.: mi.kiosco.mp"
        ayuda="Va en el mensaje de WhatsApp, para que te puedan transferir."
      />
      <BotonPrincipal textoEnviando="Guardando…">Guardar alias</BotonPrincipal>
    </form>
  );
}
