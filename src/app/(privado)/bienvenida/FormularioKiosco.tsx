"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { crearKiosco } from "@/lib/acciones/kiosco";
import type { EstadoFormulario } from "@/lib/acciones/cuenta";

export function FormularioKiosco({ largoMaximo }: { largoMaximo: number }) {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(crearKiosco, {});

  return (
    <form action={accion} className="flex flex-col gap-5">
      {estado.error && (
        <MensajeFormulario tipo="error">
          {estado.error}{" "}
          <Link href="/" className="font-semibold underline">
            Ir al inicio
          </Link>
        </MensajeFormulario>
      )}
      <Campo
        etiqueta="Nombre del kiosco"
        name="nombre"
        required
        autoFocus
        maxLength={largoMaximo}
        placeholder="Por ejemplo: Kiosco Don Pepe"
        autoComplete="organization"
      />
      <BotonPrincipal textoEnviando="Creando…">Crear mi kiosco</BotonPrincipal>
    </form>
  );
}
