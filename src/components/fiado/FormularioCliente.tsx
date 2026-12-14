"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { claseBoton } from "@/components/Botones";
import { guardarCliente } from "@/lib/acciones/clientes";
import type { EstadoFormulario } from "@/lib/acciones/cuenta";
import type { Cliente } from "@/lib/datos/clientes";

type Props = {
  cliente?: Cliente; // Si viene, es para editar; si no, es un cliente nuevo.
  largos: { nombre: number; telefono: number; nota: number };
};

// Alta y edición de cliente. Solo el nombre es obligatorio; Enter guarda.
export function FormularioCliente({ cliente, largos }: Props) {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(guardarCliente, {});
  const volver = cliente ? `/clientes/${cliente.id}` : "/";

  return (
    <form action={accion} className="flex flex-col gap-5">
      {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
      {cliente && <input type="hidden" name="id" value={cliente.id} />}
      <Campo
        etiqueta="Nombre o apodo"
        name="nombre"
        required
        autoFocus
        autoComplete="off"
        maxLength={largos.nombre}
        defaultValue={cliente?.nombre}
        placeholder="Por ejemplo: Juan, La del 3ro"
      />
      <Campo
        etiqueta="Teléfono (opcional)"
        name="telefono"
        type="tel"
        autoComplete="off"
        maxLength={largos.telefono}
        defaultValue={cliente?.telefono ?? ""}
        placeholder="Por ejemplo: 11 5555-0000"
        ayuda="Con código de área, para poder mandarle recordatorios por WhatsApp."
      />
      <Campo
        etiqueta="Nota (opcional)"
        name="nota"
        autoComplete="off"
        maxLength={largos.nota}
        defaultValue={cliente?.nota ?? ""}
        placeholder="Por ejemplo: paga los viernes"
      />
      <div className="flex flex-wrap gap-3">
        <div className="min-w-48 flex-1">
          <BotonPrincipal textoEnviando="Guardando…">{cliente ? "Guardar cambios" : "Guardar cliente"}</BotonPrincipal>
        </div>
        <Link href={volver} className={claseBoton("secundario")}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
