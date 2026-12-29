"use client";

import { useActionState, useState } from "react";
import { BotonPrincipal, Campo, MensajeFormulario } from "@/components/Formulario";
import { guardarCliente } from "@/lib/acciones/clientes";
import type { EstadoFormulario } from "@/lib/acciones/cuenta";
import type { Cliente } from "@/lib/datos/clientes";
import { centavosATexto } from "@/lib/montos";
import { CampoPesos } from "./CampoMonto";
import { BarraInferior } from "./Pantalla";

type Props = {
  cliente?: Cliente; // Si viene, es para editar; si no, es un cliente nuevo.
  largos: { nombre: number; telefono: number; nota: number };
};

// Alta y edición de cliente. Solo el nombre es obligatorio; Enter guarda.
// La deuda del cuaderno se pide solo en el alta: queda anotada como el primer fiado.
export function FormularioCliente({ cliente, largos }: Props) {
  const [estado, accion] = useActionState<EstadoFormulario, FormData>(guardarCliente, {});
  // Se guardan acá para no perder lo escrito si al guardar hay un error.
  const [nombre, setNombre] = useState(cliente?.nombre ?? "");
  const [telefono, setTelefono] = useState(cliente?.telefono ?? "");
  const [nota, setNota] = useState(cliente?.nota ?? "");
  const [tope, setTope] = useState(cliente?.tope_fiado_centavos ? centavosATexto(cliente.tope_fiado_centavos) : "");
  const [deuda, setDeuda] = useState("");

  return (
    <form action={accion} className={`flex flex-col ${cliente ? "" : "flex-1"}`}>
      <div className="flex flex-col gap-6 px-5 pt-4 pb-7">
        {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
        {cliente && <input type="hidden" name="id" value={cliente.id} />}
        <Campo
          etiqueta="Nombre o apodo"
          name="nombre"
          required
          autoFocus={!cliente} // Al editar no: en el celular se abriría el teclado y taparía el resto.
          autoComplete="off"
          maxLength={largos.nombre}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Como lo conocés vos"
        />
        <Campo
          etiqueta="Teléfono (opcional)"
          name="telefono"
          type="tel"
          autoComplete="off"
          maxLength={largos.telefono}
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="Ej.: 11 5555-0100"
          ayuda="Sirve para mandarle el recordatorio por WhatsApp."
        />
        <CampoPesos
          etiqueta="Hasta cuánto le fiás (opcional)"
          name="tope"
          texto={tope}
          alCambiar={setTope}
          placeholder="Sin tope"
          ayuda="Te avisamos cuando esté por pasarse."
        />
        {cliente && (
          <>
            <Campo
              etiqueta="Nota (opcional)"
              name="nota"
              autoComplete="off"
              maxLength={largos.nota}
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder="Ej.: paga los viernes"
            />
            <BotonPrincipal textoEnviando="Guardando…">Guardar cambios</BotonPrincipal>
          </>
        )}
      </div>

      {!cliente && (
        <>
          <div className="flex flex-1 flex-col gap-3.5 bg-azul-suave px-5 py-6">
            <div>
              <h2 className="mb-1 text-19 font-bold">¿Ya te debe algo?</h2>
              <p className="text-15">Pasá el total del cuaderno y seguís desde ahí.</p>
            </div>
            <CampoPesos
              etiqueta="Deuda del cuaderno"
              name="deuda"
              texto={deuda}
              alCambiar={setDeuda}
              placeholder={"$\u00a00"}
            />
          </div>
          <BarraInferior className="bg-azul-suave">
            <BotonPrincipal textoEnviando="Guardando…">Guardar cliente</BotonPrincipal>
          </BarraInferior>
        </>
      )}
    </form>
  );
}
