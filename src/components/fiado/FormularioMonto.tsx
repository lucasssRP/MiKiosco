"use client";

import { useRouter } from "next/navigation";
import { useActionState, type ReactNode } from "react";
import { BotonPrincipal, MensajeFormulario } from "@/components/Formulario";
import { anotar, type EstadoMovimiento } from "@/lib/acciones/movimientos";
import { textoACentavos, tocarTecla } from "@/lib/montos";
import { CampoMonto } from "./CampoMonto";
import { BarraInferior } from "./Pantalla";
import { Teclado } from "./Teclado";

// Lo que comparten "Anotar fiado" y "Registrar pago": el monto en grande, el teclado y guardar.
// Enter guarda y Escape vuelve a la cuenta.
export function FormularioMonto({
  tipo,
  clienteId,
  pregunta,
  monto,
  alCambiarMonto,
  resumen,
  atajos,
  children,
}: {
  tipo: "fiado" | "pago";
  clienteId: string;
  pregunta: string;
  monto: string;
  alCambiarMonto: (texto: string) => void;
  resumen: ReactNode; // Cómo queda la deuda, abajo del monto.
  atajos: ReactNode; // Botones que completan el monto.
  children: ReactNode; // Los otros datos.
}) {
  const router = useRouter();
  const [estado, accion] = useActionState<EstadoMovimiento, FormData>(anotar, {});

  // Si el monto no sirve (por ejemplo, un cero de más) lo dice ahí mismo, antes de guardar.
  const leido = textoACentavos(monto);
  const errorMonto = monto && !leido.ok ? leido.error : null;

  return (
    <form
      action={accion}
      aria-label={tipo === "fiado" ? "Anotar fiado" : "Registrar pago"}
      onKeyDown={(e) => e.key === "Escape" && router.push(`/clientes/${clienteId}`)}
      className="pantalla-monto flex flex-1 flex-col"
    >
      <input type="hidden" name="tipo" value={tipo} />
      <input type="hidden" name="cliente_id" value={clienteId} />

      <div className="px-5 pt-(--aire-arriba) pb-(--aire-abajo) text-center text-15">
        <p className="text-gris">{pregunta}</p>
        <CampoMonto texto={monto} alCambiar={alCambiarMonto} className={tipo === "fiado" ? "text-azul" : "text-verde"} />
        {errorMonto ? <p className="font-semibold text-rojo">{errorMonto}</p> : resumen}
      </div>

      {estado.error && (
        <div className="px-5 pb-3">
          <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>
        </div>
      )}

      {atajos && (
        <div className="flex gap-2 px-5 pb-3" onMouseDown={(e) => e.preventDefault()}>
          {atajos}
        </div>
      )}
      <div className="px-5 pb-3.5">{children}</div>

      <Teclado alTocar={(t) => alCambiarMonto(tocarTecla(monto, t))} />

      <BarraInferior>
        <BotonPrincipal variante={tipo} textoEnviando="Guardando…">
          {tipo === "fiado" ? "Guardar fiado" : "Guardar pago"}
        </BotonPrincipal>
      </BarraInferior>
    </form>
  );
}
