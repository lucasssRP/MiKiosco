import { claseBoton } from "@/components/Botones";
import { formatearPesos } from "@/lib/montos";
import { linkWhatsApp, mensajeRecordatorio, telefonoParaWhatsApp } from "@/lib/whatsapp";

// Botón "Recordar por WhatsApp": abre WhatsApp con el mensaje ya escrito (nombre y saldo).
// Si no se puede (sin teléfono, teléfono incompleto o no debe nada), queda desactivado y explica por qué.
export function RecordarPorWhatsApp({
  nombreCliente,
  nombreKiosco,
  telefono,
  saldoCentavos,
}: {
  nombreCliente: string;
  nombreKiosco: string;
  telefono: string | null;
  saldoCentavos: number;
}) {
  const numero = telefonoParaWhatsApp(telefono);
  const motivo = !numero.ok ? numero.motivo : saldoCentavos <= 0 ? "No te debe nada, no hay nada que recordarle." : null;

  if (motivo || !numero.ok) {
    return (
      <div className="flex max-w-xs flex-col gap-1">
        <button type="button" disabled aria-describedby="motivo-whatsapp" className={claseBoton("whatsapp")}>
          Recordar por WhatsApp
        </button>
        <p id="motivo-whatsapp" className="max-w-sm text-base text-gray-700">
          {motivo}
        </p>
      </div>
    );
  }

  const mensaje = mensajeRecordatorio(nombreCliente, nombreKiosco, formatearPesos(saldoCentavos));
  return (
    <a href={linkWhatsApp(numero.numero, mensaje)} target="_blank" rel="noopener noreferrer" className={claseBoton("whatsapp")}>
      Recordar por WhatsApp
    </a>
  );
}
